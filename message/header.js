function DNSHeader({
  id = 1234,
  flags = 0,
  qdcount = 0,
  ancount = 0,
  nscount = 0,
  arcount = 0,
} = {}) {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(id, 0);
  header.writeUInt16BE(flags & 0xffff, 2);
  header.writeUInt16BE(qdcount & 0xffff, 4);
  header.writeUInt16BE(ancount & 0xffff, 6);
  header.writeUInt16BE(nscount & 0xffff, 8);
  header.writeUInt16BE(arcount & 0xffff, 10);
  return header;
}

function buildFlags({
  qr = 0,
  opcode = 0,
  aa = 0,
  tc = 0,
  rd = 0,
  ra = 0,
  z = 0,
  rcode = 0,
} = {}) {
  let flags = 0;
  flags = flags | ((qr & 0x1) << 15);
  flags = flags | ((opcode & 0xf) << 11);
  flags = flags | ((aa & 0x1) << 10);
  flags = flags | ((tc & 0x1) << 9);
  flags = flags | ((rd & 0x1) << 8);
  flags = flags | ((ra & 0x1) << 7);
  flags = flags | ((z & 0x7) << 4);
  flags = flags | (rcode & 0xf);
  return flags >>> 0;
}

function parseHeaders(buffer) {
  const id = buffer.readUInt16BE(0);
  const flags = buffer.readUInt16BE(2);
  const qdcount = buffer.readUInt16BE(4);
  const ancount = buffer.readUInt16BE(6);
  const nscount = buffer.readUInt16BE(8);
  const arcount = buffer.readUInt16BE(10);
  return {
    id,
    flags,
    qdcount,
    ancount,
    nscount,
    arcount,
  };
}

module.exports = { DNSHeader, buildFlags, parseHeaders };
