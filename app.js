const dgram = require("dgram");

const { DNSHeader, buildFlags, parseHeaders } = require("./message/header");
const { passQuestions, parseQuestions } = require("./message/question");
const { getAnswer, buildAnswer } = require("./message/answer");

console.log("Logs from your program will appear here!");
const udpSocket = dgram.createSocket("udp4");
udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (buf, rinfo) => {
  try {
    const parsedHeader = parseHeaders(buf);
    const flags = buildFlags({ qr: 1, qdcount: 1 });
    const questions = parseQuestions(buf);
    const question = passQuestions(questions);
    const answer = getAnswer(questions[0]);
    const header = DNSHeader({
      id: parsedHeader.id,
      flags: flags,
      qdcount: parsedHeader.qdcount,
      ancount: answer.length,
      nscount: parsedHeader.nscount,
      arcount: parsedHeader.arcount,
    });
    const encodedAnswer = buildAnswer(answer);
    const response = Buffer.concat([header, question, encodedAnswer]);
    udpSocket.send(response, 0, response.length, rinfo.port, rinfo.address);
  } catch (e) {
    console.log(`Error receiving data: ${e}`);
  }
});

udpSocket.on("error", (err) => {
  console.log(`Error: ${err}`);
});

udpSocket.on("listening", () => {
  const address = udpSocket.address();
  console.log(`Server listening ${address.address}:${address.port}`);
});
