import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { Readable, PassThrough } from "node:stream";
import http from "http";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import guestRoutes from "../routes/guestRoutes.js";
import { guestController } from "../controllers/guestController.js";
import { GuestModel, sanitizeGuestPublicRecord } from "../models/guestModel.js";
import { GuestIdCardModel } from "../models/guestIdCardModel.js";
import { validateIdCardBuffer, parseMultipartFile, parseDataUrl, sanitizeFileName } from "../utils/idCardHelper.js";
import { signJwt } from "../services/jwtService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = path.resolve(__dirname, "../database");

const snapshotFile = (name) => {
  const full = path.join(DB_DIR, name);
  return {
    path: full,
    existed: fs.existsSync(full),
    content: fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null,
  };
};

const guestsSnap = snapshotFile("guests_store.json");
const idCardsSnap = snapshotFile("id_cards_store.json");

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const WEBP_BYTES = Buffer.concat([
  Buffer.from("RIFF", "ascii"),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from("WEBP", "ascii"),
  Buffer.from("VP8 ", "ascii"),
]);
const PDF_BYTES = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n", "utf8");

function createMockReq({ params = {}, query = {}, headers = {}, body = undefined } = {}) {
  const req = new Readable({ read() {} });
  req.params = params;
  req.query = query;
  req.headers = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  req.body = body;
  req.app = { get: () => null };
  return req;
}

function createMockRes() {
  const headers = {};
  const res = {
    statusCode: 200,
    headers,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    removeHeader(k) {
      delete headers[k.toLowerCase()];
    },
    getHeader(k) {
      return headers[k.toLowerCase()];
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe("Guest ID Card Photo & PDF Storage", () => {
  const createdIds = [];

  after(async () => {
    for (const id of createdIds) {
      await GuestModel.delete(id).catch(() => {});
    }
    for (const snap of [guestsSnap, idCardsSnap]) {
      if (snap.existed) {
        fs.writeFileSync(snap.path, snap.content, "utf8");
      } else if (fs.existsSync(snap.path)) {
        fs.unlinkSync(snap.path);
      }
    }
  });

  it("validates photo magic bytes (PNG/JPEG/WEBP) and PDF magic bytes while rejecting HTML/SVG", () => {
    const pngRes = validateIdCardBuffer(PNG_BYTES, "application/octet-stream", "passport");
    assert.equal(pngRes.mimeType, "image/png");
    assert.equal(pngRes.fileName, "passport.png");

    const jpegRes = validateIdCardBuffer(JPEG_BYTES, "image/jpg", "aadhaar.jpg");
    assert.equal(jpegRes.mimeType, "image/jpeg");
    assert.equal(jpegRes.fileName, "aadhaar.jpg");

    const webpRes = validateIdCardBuffer(WEBP_BYTES, "image/webp", "photo.webp");
    assert.equal(webpRes.mimeType, "image/webp");
    assert.equal(webpRes.fileName, "photo.webp");

    const pdfRes = validateIdCardBuffer(PDF_BYTES, "application/pdf", "license.pdf");
    assert.equal(pdfRes.mimeType, "application/pdf");
    assert.equal(pdfRes.fileName, "license.pdf");

    assert.throws(
      () => validateIdCardBuffer(Buffer.from("<svg><script/></svg>"), "image/svg+xml", "evil.svg"),
      /Unsupported/
    );
    assert.throws(
      () => validateIdCardBuffer(Buffer.from("plain text payload"), "text/plain", "notes.txt"),
      /Unsupported/
    );
  });

  it("parses multipart/form-data binary uploads accurately without byte corruption", () => {
    const boundary = "----TestBoundary12345";
    const header = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="guest_photo.png"\r\nContent-Type: image/png\r\n\r\n`,
      "utf8"
    );
    const footer = Buffer.from(`\r\n--${boundary}--\r\n`, "utf8");
    const body = Buffer.concat([header, PNG_BYTES, footer]);

    const parsed = parseMultipartFile(body, `multipart/form-data; boundary=${boundary}`);
    assert.ok(parsed);
    assert.equal(parsed.fileName, "guest_photo.png");
    assert.equal(parsed.mimeType, "image/png");
    assert.deepEqual(parsed.fileData, PNG_BYTES);
  });

  it("stores, serves with auth protection, downloads, replaces (photo & PDF), masks internal URLs, and deletes guest ID cards", async () => {
    const adminToken = signJwt({ id: "user_admin_01", role: "admin", wedding_id: "all" });
    const otherWeddingToken = signJwt({ id: "marriage_wedding_99", role: "marriage_client", wedding_id: "wedding_99" });

    // 1. Create guest via inline Data URL (photo JPEG)
    const jpegDataUrl = `data:image/jpeg;base64,${JPEG_BYTES.toString("base64")}`;
    const createReq = createMockReq({
      headers: { "x-user-role": "admin" },
      body: {
        wedding_id: "wedding_01",
        guest_name: "Test Guest Photo",
        side: "Groom",
        id_card_copy: jpegDataUrl,
        id_card_file_name: "pan_card.jpg",
      },
    });
    const createRes = createMockRes();
    await guestController.createGuest(createReq, createRes);
    assert.equal(createRes.statusCode, 201);
    const guest = createRes.body.data;
    createdIds.push(guest.id);

    assert.equal(guest.id_card_received, "Yes");
    assert.equal(guest.id_card_copy, "pan_card.jpg");
    assert.equal(guest.has_id_card, true);
    assert.doesNotMatch(String(guest.id_card_copy), /\/api\/guests/i);
    assert.equal(guest.id_card_mime_type, "image/jpeg");
    assert.equal(guest.id_card_file_name, "pan_card.jpg");

    // 1b. Block unauthenticated direct URL access (401), spoofed bare role header (401), and other-wedding access (403)
    const unauthRes = createMockRes();
    await guestController.getGuestIdCard(createMockReq({ params: { id: guest.id } }), unauthRes);
    assert.equal(unauthRes.statusCode, 401);

    const spoofedRoleOnlyRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { "x-user-role": "admin" },
      }),
      spoofedRoleOnlyRes
    );
    assert.equal(spoofedRoleOnlyRes.statusCode, 401);

    const wrongWeddingRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { authorization: `Bearer ${otherWeddingToken}` },
      }),
      wrongWeddingRes
    );
    assert.equal(wrongWeddingRes.statusCode, 403);

    // 1c. Accept fallback mock_call_center_, mock_admin_, and verified session header fallback when Authorization is absent
    const mockAdminRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { authorization: `bearer mock_admin_${Date.now()}` },
      }),
      mockAdminRes
    );
    assert.equal(mockAdminRes.statusCode, 200);

    const verifiedUserHeaderRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { "x-user-role": "admin", "x-user-id": "user_admin_01" },
      }),
      verifiedUserHeaderRes
    );
    assert.equal(verifiedUserHeaderRes.statusCode, 200);

    // 2. Serve stored photo inline to authenticated admin
    const getPhotoRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { authorization: `Bearer ${adminToken}` },
      }),
      getPhotoRes
    );
    assert.equal(getPhotoRes.statusCode, 200);
    assert.equal(getPhotoRes.getHeader("content-type"), "image/jpeg");
    assert.match(getPhotoRes.getHeader("content-disposition"), /^inline;/);
    assert.match(getPhotoRes.getHeader("cache-control"), /no-store/i);
    assert.deepEqual(getPhotoRes.body, JPEG_BYTES);

    // 3. Replace with PDF via multipart/form-data binary body
    const boundary = "----PdfBoundary99";
    const multipartBody = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="aadhaar_id.pdf"\r\nContent-Type: application/pdf\r\n\r\n`,
        "utf8"
      ),
      PDF_BYTES,
      Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"),
    ]);
    const uploadPdfReq = createMockReq({
      params: { id: guest.id },
      headers: {
        "x-user-role": "admin",
        "content-type": `multipart/form-data; boundary=${boundary}`,
      },
      body: multipartBody,
    });
    const uploadPdfRes = createMockRes();
    await guestController.uploadGuestIdCard(uploadPdfReq, uploadPdfRes);
    assert.equal(uploadPdfRes.statusCode, 200);
    assert.equal(uploadPdfRes.body.data.id_card_mime_type, "application/pdf");
    assert.equal(uploadPdfRes.body.data.id_card_file_name, "aadhaar_id.pdf");
    assert.equal(uploadPdfRes.body.data.id_card_copy, "aadhaar_id.pdf");

    // 4. Download stored PDF binary with ?download=1
    const dlPdfRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        query: { download: "1" },
        headers: { authorization: `Bearer ${adminToken}` },
      }),
      dlPdfRes
    );
    assert.equal(dlPdfRes.statusCode, 200);
    assert.equal(dlPdfRes.getHeader("content-type"), "application/pdf");
    assert.match(dlPdfRes.getHeader("content-disposition"), /^attachment;/);
    assert.deepEqual(dlPdfRes.body, PDF_BYTES);

    // 5. Replace with raw WEBP photo binary + x-file-name
    const rawWebpReq = createMockReq({
      params: { id: guest.id },
      headers: {
        "x-user-role": "admin",
        "content-type": "image/webp",
        "x-file-name": encodeURIComponent("voter_id.webp"),
      },
      body: WEBP_BYTES,
    });
    const rawWebpRes = createMockRes();
    await guestController.uploadGuestIdCard(rawWebpReq, rawWebpRes);
    assert.equal(rawWebpRes.statusCode, 200);
    assert.equal(rawWebpRes.body.data.id_card_mime_type, "image/webp");
    assert.equal(rawWebpRes.body.data.id_card_file_name, "voter_id.webp");

    // 6. Reject unsupported HTML upload with HTTP 400
    const badReq = createMockReq({
      params: { id: guest.id },
      headers: { "x-user-role": "admin", "content-type": "text/html", "x-file-name": "bad.html" },
      body: Buffer.from("<html>bad</html>"),
    });
    const badRes = createMockRes();
    await guestController.uploadGuestIdCard(badReq, badRes);
    assert.equal(badRes.statusCode, 400);

    // 7. Delete ID card with markPending=true
    const delRes = createMockRes();
    await guestController.deleteGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        query: { markPending: "true" },
        headers: { "x-user-role": "admin" },
      }),
      delRes
    );
    assert.equal(delRes.statusCode, 200);
    assert.equal(delRes.body.data.id_card_copy, null);
    assert.equal(delRes.body.data.id_card_received, "No");

    const missingRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: guest.id },
        headers: { authorization: `Bearer ${adminToken}` },
      }),
      missingRes
    );
    assert.equal(missingRes.statusCode, 404);

    // 8. Verify legacy /api/guests/.../id-card paths are masked before returning to UI
    const masked = sanitizeGuestPublicRecord({
      id: "guest_8ee9a90b",
      id_card_copy: "/api/guests/guest_8ee9a90b/id-card?v=1795720256969",
      id_card_mime_type: "application/pdf",
      id_card_file_name: "guest_id.pdf",
    });
    assert.equal(masked.id_card_copy, "guest_id.pdf");
    assert.equal(masked.has_id_card, true);

    const cleared = sanitizeGuestPublicRecord({
      id: "guest_8ee9a90b",
      id_card_copy: null,
      id_card_mime_type: null,
      id_card_file_name: null,
    });
    assert.equal(cleared.has_id_card, false);
  });

  it("handles updateGuest followed by uploadGuestIdCard replacement and remove_id_card deletion", async () => {
    const adminToken = signJwt({ id: "user_admin_01", role: "admin", wedding_id: "all" });
    const created = await GuestModel.create({
      wedding_id: "wedding_01",
      guest_name: "Replace Flow Guest",
      side: "Bride",
      id_card_copy: `data:image/jpeg;base64,${JPEG_BYTES.toString("base64")}`,
      id_card_file_name: "initial.jpg",
    });
    createdIds.push(created.id);
    assert.equal(created.id_card_copy, "initial.jpg");
    assert.equal(created.has_id_card, true);

    // Simulate frontend updateGuest PUT (without stale id_card fields) + POST /id-card replacement
    const putRes = createMockRes();
    await guestController.updateGuest(
      createMockReq({
        params: { id: created.id },
        headers: { "x-user-role": "admin" },
        body: {
          guest_name: "Replace Flow Guest Updated",
          remove_id_card: false,
        },
      }),
      putRes
    );
    assert.equal(putRes.statusCode, 200);

    const boundary = "----ReplaceBoundary77";
    const multipartBody = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="replacement_passport.png"\r\nContent-Type: image/png\r\n\r\n`,
        "utf8"
      ),
      PNG_BYTES,
      Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"),
    ]);
    const replaceRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: created.id },
        headers: {
          "x-user-role": "admin",
          "content-type": `multipart/form-data; boundary=${boundary}`,
        },
        body: multipartBody,
      }),
      replaceRes
    );
    assert.equal(replaceRes.statusCode, 200);
    assert.equal(replaceRes.body.data.id_card_copy, "replacement_passport.png");
    assert.equal(replaceRes.body.data.id_card_file_name, "replacement_passport.png");
    assert.equal(replaceRes.body.data.id_card_mime_type, "image/png");
    assert.equal(replaceRes.body.data.has_id_card, true);

    const fetchRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: created.id },
        headers: { authorization: `Bearer ${adminToken}` },
      }),
      fetchRes
    );
    assert.equal(fetchRes.statusCode, 200);
    assert.equal(fetchRes.getHeader("content-type"), "image/png");
    assert.deepEqual(fetchRes.body, PNG_BYTES);

    // Simulate remove_id_card via updateGuest PUT
    const removeRes = createMockRes();
    await guestController.updateGuest(
      createMockReq({
        params: { id: created.id },
        headers: { "x-user-role": "admin" },
        body: {
          id_card_copy: "",
          id_card_received: "No",
          remove_id_card: true,
        },
      }),
      removeRes
    );
    assert.equal(removeRes.statusCode, 200);
    assert.equal(removeRes.body.data.id_card_copy, null);
    assert.equal(removeRes.body.data.has_id_card, false);
    assert.equal(removeRes.body.data.id_card_received, "No");
  });

  it("caps long filenames to avoid VARCHAR(255) overflow and supports filename* multipart headers", () => {
    const longName = `${"a".repeat(300)}.png`;
    const safe = sanitizeFileName(longName, "image/png");
    assert.ok(safe.length <= 200);
    assert.ok(safe.endsWith(".png"));

    const boundary = "----StarBoundary";
    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename*=UTF-8''my%20id%20card.pdf\r\nContent-Type: application/pdf\r\n\r\n`,
        "utf8"
      ),
      PDF_BYTES,
      Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"),
    ]);
    const parsed = parseMultipartFile(body, `multipart/form-data; boundary=${boundary}`);
    assert.equal(parsed.fileName, "my id card.pdf");
    assert.equal(parsed.mimeType, "application/pdf");
    assert.deepEqual(parsed.fileData, PDF_BYTES);
  });

  it("handles Data URL parsing cleanly and confirms schema.sql contains guest_id_cards", () => {
    const parsed = parseDataUrl(`data:application/pdf;base64,${PDF_BYTES.toString("base64")}`, "id_proof");
    assert.equal(parsed.mimeType, "application/pdf");
    assert.equal(parsed.fileName, "id_proof.pdf");
    assert.deepEqual(parsed.fileData, PDF_BYTES);

    const stored = GuestIdCardModel.getByGuestId("nonexistent_guest_999");
    assert.ok(stored instanceof Promise);

    const schemaSql = fs.readFileSync(path.resolve(__dirname, "../schema.sql"), "utf8");
    assert.match(schemaSql, /CREATE TABLE IF NOT EXISTS guest_id_cards/i);
    assert.match(schemaSql, /file_data BYTEA NOT NULL/i);
    assert.doesNotMatch(schemaSql, /DROP TABLE|TRUNCATE/i);
  });

  it("preserves legacy guest data intact on read and non-ID-card edits", async () => {
    const legacyGuest = await GuestModel.create({
      wedding_id: "wedding_01",
      guest_name: "Legacy Guest Name",
      contact: "+91 99999 00000",
      side: "Bride",
      id_card_received: "Yes",
      id_card_copy: "Passport_Scan_2025.pdf",
    });
    createdIds.push(legacyGuest.id);

    // Updating another field preserves existing id_card_copy untouched
    const updated = await GuestModel.update(legacyGuest.id, {
      arrival_location: "Jaipur Airport",
      id_card_copy: legacyGuest.id_card_copy,
    });
    assert.equal(updated.id_card_copy, "Passport_Scan_2025.pdf");
    assert.equal(updated.id_card_received, "Yes");
    assert.equal(updated.arrival_location, "Jaipur Airport");
  });

  it("allows Admin to change/replace ID cards for any guest across weddings while blocking non-admins and spoofed headers", async () => {
    const adminToken = signJwt({ id: "user_admin_01", role: "admin", wedding_id: "all" });
    const scopedAdminToken = signJwt({ id: "user_admin_01", role: "admin", wedding_id: "wedding_01" });
    const callCenterToken = signJwt({ id: "user_agent_01", role: "call_center", wedding_id: "wedding_01" });
    const clientToken = signJwt({ id: "marriage_wedding_99", role: "marriage_client", wedding_id: "wedding_99" });

    const otherWeddingGuest = await GuestModel.create({
      wedding_id: "wedding_99",
      guest_name: "Any Wedding Guest",
      side: "Groom",
    });
    createdIds.push(otherWeddingGuest.id);

    // Unauthenticated mutation without token or role -> 401
    const unauthUploadRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: { "content-type": "image/jpeg", "x-file-name": "unauth.jpg" },
        body: JPEG_BYTES,
      }),
      unauthUploadRes
    );
    assert.equal(unauthUploadRes.statusCode, 401);

    // Call center with spoofed x-user-role: admin header -> 403
    const callCenterRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: {
          authorization: `Bearer ${callCenterToken}`,
          "x-user-role": "admin",
          "content-type": "image/jpeg",
          "x-file-name": "agent_blocked.jpg",
        },
        body: JPEG_BYTES,
      }),
      callCenterRes
    );
    assert.equal(callCenterRes.statusCode, 403);

    // Marriage client -> 403 on upload and delete
    const clientUploadRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: {
          authorization: `Bearer ${clientToken}`,
          "content-type": "image/jpeg",
          "x-file-name": "client_blocked.jpg",
        },
        body: JPEG_BYTES,
      }),
      clientUploadRes
    );
    assert.equal(clientUploadRes.statusCode, 403);

    const clientDeleteRes = createMockRes();
    await guestController.deleteGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: { authorization: `Bearer ${clientToken}` },
      }),
      clientDeleteRes
    );
    assert.equal(clientDeleteRes.statusCode, 403);

    // Admin uploads & replaces ID card on wedding_99 guest using Bearer JWT (even with wedding_01 in token)
    const adminUploadRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: {
          authorization: `Bearer ${scopedAdminToken}`,
          "content-type": "image/jpeg",
          "x-file-name": "admin_first.jpg",
        },
        body: JPEG_BYTES,
      }),
      adminUploadRes
    );
    assert.equal(adminUploadRes.statusCode, 200);
    assert.equal(adminUploadRes.body.data.id_card_file_name, "admin_first.jpg");

    const adminReplaceRes = createMockRes();
    await guestController.uploadGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: {
          authorization: `Bearer ${adminToken}`,
          "content-type": "application/pdf",
          "x-file-name": "admin_replaced.pdf",
        },
        body: PDF_BYTES,
      }),
      adminReplaceRes
    );
    assert.equal(adminReplaceRes.statusCode, 200);
    assert.equal(adminReplaceRes.body.data.id_card_file_name, "admin_replaced.pdf");
    assert.equal(adminReplaceRes.body.data.id_card_mime_type, "application/pdf");

    // Admin previews ID card of guest in wedding_99 without wedding restriction
    const adminPreviewRes = createMockRes();
    await guestController.getGuestIdCard(
      createMockReq({
        params: { id: otherWeddingGuest.id },
        headers: { authorization: `Bearer ${scopedAdminToken}` },
      }),
      adminPreviewRes
    );
    assert.equal(adminPreviewRes.statusCode, 200);
    assert.equal(adminPreviewRes.getHeader("content-type"), "application/pdf");
    assert.deepEqual(adminPreviewRes.body, PDF_BYTES);
  });

  it("handles full Express middleware flow for creating a new guest, uploading ID, replacing, and ?token= preview fallback", async () => {
    const app = express();
    app.use(express.json({ limit: "25mb" }));
    app.use(express.urlencoded({ extended: true, limit: "25mb" }));
    app.use("/api/guests", guestRoutes);

    const dispatch = (method, url, headers = {}, bodyBuf = null) =>
      new Promise((resolve, reject) => {
        const req = new http.IncomingMessage(new PassThrough());
        req.method = method;
        req.url = url;
        req.headers = Object.fromEntries(
          Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)])
        );
        if (bodyBuf) req.headers["content-length"] = String(bodyBuf.length);

        const chunks = [];
        const res = new http.ServerResponse(req);
        const origWrite = res.write.bind(res);
        const origEnd = res.end.bind(res);
        res.write = (chunk, encoding, cb) => {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          return origWrite(chunk, encoding, cb);
        };
        res.end = (chunk, encoding, cb) => {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          resolve({
            statusCode: res.statusCode,
            headers: res.getHeaders(),
            body: Buffer.concat(chunks),
          });
          return origEnd(chunk, encoding, cb);
        };

        app.handle(req, res, reject);
        if (bodyBuf) req.push(bodyBuf);
        req.push(null);
      });

    const createRes = await dispatch(
      "POST",
      "/api/guests",
      {
        "content-type": "application/json",
        authorization: `Bearer mock_admin_${Date.now()}`,
        "x-user-role": "admin",
        "x-user-id": "user_admin_01",
      },
      Buffer.from(
        JSON.stringify({
          wedding_id: "wedding_01",
          guest_name: "New Express Flow Guest",
          side: "Bride",
          id_card_received: "No",
          id_card_copy: null,
        })
      )
    );
    assert.equal(createRes.statusCode, 201);
    const createdGuest = JSON.parse(createRes.body.toString("utf8")).data;
    createdIds.push(createdGuest.id);
    assert.equal(createdGuest.has_id_card, false);

    // Step 2: Upload initial PNG ID card through rawIdCardParser middleware
    const b1 = "----WebKitFormBoundaryNewGuest1";
    const mp1 = Buffer.concat([
      Buffer.from(
        `--${b1}\r\nContent-Disposition: form-data; name="file"; filename="aadhaar_front.png"\r\nContent-Type: image/png\r\n\r\n`,
        "utf8"
      ),
      PNG_BYTES,
      Buffer.from(`\r\n--${b1}--\r\n`, "utf8"),
    ]);
    const uploadRes = await dispatch(
      "POST",
      `/api/guests/${createdGuest.id}/id-card`,
      {
        "content-type": `multipart/form-data; boundary=${b1}`,
        authorization: `Bearer mock_admin_${Date.now()}`,
        "x-user-role": "admin",
        "x-user-id": "user_admin_01",
      },
      mp1
    );
    assert.equal(uploadRes.statusCode, 200);
    const uploadedGuest = JSON.parse(uploadRes.body.toString("utf8")).data;
    assert.equal(uploadedGuest.id_card_received, "Yes");
    assert.equal(uploadedGuest.has_id_card, true);
    assert.equal(uploadedGuest.id_card_file_name, "aadhaar_front.png");

    // Step 3: Preview via ?token= query fallback even with no Authorization header (simulating proxy stripping headers)
    const retryToken = `mock_admin_${Date.now()}`;
    const previewRes = await dispatch(
      "GET",
      `/api/guests/${createdGuest.id}/id-card?_t=${Date.now()}&token=${encodeURIComponent(retryToken)}`
    );
    assert.equal(previewRes.statusCode, 200);
    assert.equal(previewRes.headers["content-type"], "image/png");
    assert.deepEqual(previewRes.body, PNG_BYTES);

    // Step 4: Replace via PUT /api/guests/:id/id-card with PDF
    const b2 = "----WebKitFormBoundaryReplacePdf2";
    const mp2 = Buffer.concat([
      Buffer.from(
        `--${b2}\r\nContent-Disposition: form-data; name="file"; filename="passport_full.pdf"\r\nContent-Type: application/pdf\r\n\r\n`,
        "utf8"
      ),
      PDF_BYTES,
      Buffer.from(`\r\n--${b2}--\r\n`, "utf8"),
    ]);
    const replaceRes = await dispatch(
      "PUT",
      `/api/guests/${createdGuest.id}/id-card`,
      {
        "content-type": `multipart/form-data; boundary=${b2}`,
        authorization: `Bearer mock_admin_${Date.now()}`,
        "x-user-role": "admin",
        "x-user-id": "user_admin_01",
      },
      mp2
    );
    assert.equal(replaceRes.statusCode, 200);
    const replacedGuest = JSON.parse(replaceRes.body.toString("utf8")).data;
    assert.equal(replacedGuest.id_card_mime_type, "application/pdf");
    assert.equal(replacedGuest.id_card_file_name, "passport_full.pdf");
  });
});
