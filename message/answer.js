const { db } = require("../db");

function get_qtype(type) {
  switch (type) {
    case 1:
      return "A";
    case 2:
      return "AAAA";
    default:
      return "";
  }
}

function getAnswer(question) {
  const qtype = get_qtype(question.qtype);
  const res = db[question.qname][qtype];
  return res;
}

function buildARecordAnswer(ip, ttl) {
  const name = Buffer.from([0xc0, 0x0c]);

  const type = Buffer.alloc(2);
  type.writeUInt16BE(1);

  const clazz = Buffer.alloc(2);
  clazz.writeUInt16BE(1);

  const ttlBuf = Buffer.alloc(4);
  ttlBuf.writeUInt32BE(ttl);

  const rdata = Buffer.from(ip.split(".").map(Number));

  const rdlength = Buffer.alloc(2);
  rdlength.writeUInt16BE(rdata.length);

  return Buffer.concat([name, type, clazz, ttlBuf, rdlength, rdata]);
}

function buildAnswer(records) {
  if (!records) return [];

  const answers = [];

  for (const rec of records) {
    const answer = buildARecordAnswer(rec.address, rec.ttl);
    answers.push(answer);
  }
  return Buffer.concat(answers);
}
module.exports = { getAnswer, buildAnswer };
