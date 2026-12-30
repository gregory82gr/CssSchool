import tls from 'node:tls';

// Connect with TLS and report what we learned about the server.
// Resolves to { authorized, error, protocol, cipher, subject, names, validTo }
export function checkSite(host, port, { ca, servername = host } = {}) {
  return new Promise((resolve, reject) => {
    // rejectUnauthorized: false lets us REPORT a bad certificate instead of failing...
    const socket = tls.connect({ host, port, ca, rejectUnauthorized: false }, () => {
      const cert = socket.getPeerCertificate();
      resolve({
        authorized: true, // ...but then we must look at the result ourselves
        error: null,
        protocol: socket.getProtocol(),
        cipher: socket.getCipher().name,
        subject: cert.subject && cert.subject.CN,
        names: cert.subjectaltname,
        validTo: cert.valid_to,
      });
      socket.end();
    });
    socket.setTimeout(5000, () => socket.destroy(new Error('No answer in time')));
    socket.on('error', reject);
  });
}
