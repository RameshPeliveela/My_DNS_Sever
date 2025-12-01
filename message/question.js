// Encoding questions
function encodeName(domain) {
  const buffers = [];
  const parts = domain.toString().split(".");

  for (let part of parts) {
    const label = Buffer.from(part, "ascii");
    buffers.push(Buffer.from([part.length]));
    buffers.push(label);
  }
  buffers.push(Buffer.from([0]));
  return Buffer.concat(buffers);
}

function buildQuestion(domain, type = 1, cls = 1) {
  const domainName = encodeName(domain);
  const qtype = Buffer.alloc(2);
  qtype.writeUInt16BE(type, 0);
  const qclass = Buffer.alloc(2);
  qclass.writeUInt16BE(cls, 0);
  return Buffer.concat([domainName, qtype, qclass]);
}

function passQuestions(questions) {
  const arr = [];
  for (let qus of questions) {
    let q = buildQuestion(qus.qname, qus.qtype, qus.qclass);
    arr.push(q);
  }
  return Buffer.concat(arr);
}

//decoding questions
function parseQuestions(buffer) {
  let offset = 12;
  const qdcount = buffer.readUInt16BE(4);
  questions = [];
  for (i = 0; i < qdcount; i++) {
    q = parseSingleQuestion(buffer, offset);
    offset = q.totalLength + offset;
    questions.push(q);
  }
  return questions;
}

function parseSingleQuestion(buffer, offset) {
  const { qname, bytesRead } = decodeName(buffer, offset);
  qtype = buffer.readUInt16BE(bytesRead + offset);
  qclass = buffer.readUInt16BE(bytesRead + offset + 2);
  return {
    qname,
    qtype,
    qclass,
    totalLength: bytesRead + 4,
  };
}

function decodeName(buffer, offset) {
  labels = [];
  let pos = offset;
  while (true) {
    let len = buffer[pos];
    if (len === 0) {
      pos = pos + 1;
      break;
    }
    let label = buffer.slice(pos + 1, pos + len + 1).toString("ascii");
    labels.push(label);
    pos = pos + len + 1;
  }

  return {
    qname: labels.join("."),
    bytesRead: pos - offset,
  };
}

module.exports = { passQuestions, parseQuestions };
