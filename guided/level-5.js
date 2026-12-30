/* Guided parts of the Level 5 chapters: one animation and one warm-up per chapter.
   The format is described at the top of level-1.js. These chapters already have 3D models
   of the packets, so the animations here explain the idea beside each model. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part Q · The network, layer by layer ---------- */
  net01: {
    motion: {
      title: 'Where the waiting comes from', before: 'The internet and the web',
      html: `<div class="cd1 mv-out">One round trip: 40 ms</div><div class="bars"><small class="l1">First visit</small><div class="br0"><i class="b0 a1">DNS</i><i class="b0 a2">TCP</i><i class="b0 a3">TLS</i><i class="b0 a4">HTTP</i></div><small class="l2">Next request, same connection</small><div class="br0"><i class="b0 c1">HTTP</i></div><small class="l3">Answer from the service worker</small><div class="br0"><i class="b0 d1"></i></div></div><div class="mv-out tot">0 ms</div>`,
      css: `.cd1, .tot { text-align: center; } .bars { margin: 1rem 0; } .br0 { display: flex; gap: 2px; height: 2.4rem; margin: .2rem 0 .7rem; border-bottom: 2px solid var(--line); } .b0 { display: grid; place-items: center; width: 0; overflow: hidden; border-radius: 6px; background: var(--accent-soft); font: 700 .84rem var(--font); transition: width .7s; } .d1 { background: var(--accent); }`,
      steps: [
        { say: 'Suppose the server is 40 ms away, there and back. That time is the RTT. Every question that must wait for its answer costs one RTT.', on: ['.cd1'] },
        { say: 'First the name becomes an address: **DNS**. This is a trip to a resolver, which is often nearer; here we count it as 40 ms too.', set: { '.a1': 'width:24%' }, text: { '.tot': '40 ms' }, on: ['.a1'] },
        { say: 'Then **TCP** opens the connection, and **TLS 1.3** agrees on the keys. One round trip each.', set: { '.a2': 'width:24%', '.a3': 'width:24%' }, text: { '.tot': '120 ms' }, on: ['.a2', '.a3'] },
        { say: 'Only now does the request itself go out. After about 160 ms, the first byte of the page arrives.', set: { '.a4': 'width:24%' }, text: { '.tot': '160 ms to the first byte' }, on: ['.a4'] },
        { say: 'The next file uses the same connection. Three of the four waits are gone.', set: { '.c1': 'width:24%' }, text: { '.tot': '40 ms' }, on: ['.c1'] },
        { say: 'And an answer that is already in the browser does not travel at all. The cheapest round trip is the one that you do not make.', set: { '.d1': 'width:2%' }, text: { '.tot': 'about 0 ms of network' }, on: ['.d1'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'One click, in order', task: 'It is the first visit, and nothing is in a cache.',
        items: [
          ['DNS gives the IP address of the name', 'You have a name. Packets need a number.'],
          ['TCP opens a connection: SYN, SYN-ACK, ACK', 'Now you know where to send. Open the line.'],
          ['TLS agrees on keys and checks the certificate', 'The line is open, but anyone can listen.'],
          ['The browser sends `GET /CssSchool/`', 'The tunnel is ready. Ask for the page.'],
          ['The server answers with 200 and the file', 'It got your question.'],
          ['The browser draws the page', 'The HTML has arrived.'],
        ] },
      { kind: 'sort', title: 'Latency or bandwidth?', task: 'What does each change really improve?',
        groups: [['lat', 'Less waiting (latency)'], ['bw', 'More data per second (bandwidth)']],
        items: [
          ['A copy of the site on a server in your city', 'lat', 'Every round trip is shorter.'],
          ['A plan with 1 Gbit/s in place of 100 Mbit/s', 'bw', 'Good for big files. The trip is as long as before.'],
          ['Using an open connection again', 'lat', 'No new TCP and TLS round trips.'],
          ['A service worker that answers from its cache', 'lat', 'No trip at all.'],
        ] },
    ],
  },

  net02: {
    motion: {
      title: 'Which label changes on the way?', before: 'The same request, byte by byte',
      html: `<div class="path0"><i class="st0 s1">💻</i><i class="st0 s2">🏠</i><i class="st0 s3">⚙️</i><i class="st0 s4">🖥️</i></div><div class="fr0"><div class="rw ma"><small>Link: MAC addresses</small><b class="v1">laptop → home router</b></div><div class="rw ip"><small>Internet: IP addresses</small><b class="v2">192.168.1.20 → 185.199.108.153</b></div><div class="rw tt"><small>Internet: TTL</small><b class="v3">64</b></div><div class="rw da"><small>Transport and data</small><b>port 80, GET /CssSchool/</b></div></div>`,
      css: `.path0 { display: flex; justify-content: space-between; margin-bottom: 1rem; border-bottom: 2px dashed var(--muted); padding-bottom: .6rem; } .st0 { font-style: normal; font-size: 1.5rem; width: 2.8rem; height: 2.8rem; display: grid; place-items: center; border-radius: 50%; background: var(--panel); border: 2px solid var(--line); } .fr0 { display: grid; gap: .4rem; } .rw { display: grid; padding: .4rem .8rem; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); } .rw b { font: 700 .84rem/1.5 var(--mono); overflow-wrap: anywhere; }`,
      steps: [
        { say: 'Your laptop sends a packet. The frame is only for the next device, the home router. The IP packet inside is for the server.', on: ['.s1', '.ma', '.ip'] },
        { say: 'The home router takes the packet out of its frame, and lowers the TTL by one. It also does NAT: it writes its **public** address as the source, and usually a port of its own.', text: { '.v1': '(a new frame is needed)', '.v2': '203.0.113.7 → 185.199.108.153', '.v3': '63' }, on: ['.s2', '.ip', '.tt'] },
        { say: 'Then it packs the packet into a **new** frame, for the next router.', text: { '.v1': 'home router → next router' }, on: ['.ma'] },
        { say: 'Every router does the same: old frame off, TTL minus one, new frame on. The IP addresses now stay as they are.', text: { '.v1': 'router → next router', '.v3': '62, 61, 60 …' }, on: ['.s3', '.ma', '.tt'] },
        { say: 'On the last link, the frame is for the server itself. The data inside never changed.', text: { '.v1': 'last router → server', '.v3': '53' }, on: ['.s4', '.da'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which layer?', task: 'Put each thing on its layer of the TCP/IP model.',
        groups: [['app', 'Application'], ['tra', 'Transport'], ['int', 'Internet'], ['lnk', 'Link']],
        items: [
          ['`GET /CssSchool/`', 'app', 'HTTP is what the two programs say to each other.'],
          ['Port 443', 'tra', 'It names the program.'],
          ['`185.199.108.153`', 'int', 'It names the computer, across all networks.'],
          ['A MAC address', 'lnk', 'It names the next device on the same link.'],
          ['A DNS question', 'app', 'Names are a matter for applications. DNS travels inside UDP.'],
          ['The TTL', 'int', 'Every router on the way lowers it.'],
        ] },
      { kind: 'order', title: 'Pack the request', task: 'Go down the layers of your laptop.',
        items: [
          ['The browser writes `GET /CssSchool/`', 'Start with the message itself.'],
          ['TCP adds ports and a sequence number', 'Which program, and which place in the stream?'],
          ['IP adds the two IP addresses and the TTL', 'The segment is ready. To which computer?'],
          ['Wi-Fi or Ethernet adds the MAC addresses and a checksum', 'The packet is ready. To which next device?'],
          ['The bits leave through the air or the cable', 'All the envelopes are closed.'],
        ] },
    ],
  },

  net03: {
    motion: {
      title: 'Is it here, or behind the router?', before: 'IPv6: 128 bits',
      html: `<div class="gr0"><small>to</small><b class="o1">192</b><b class="o2">168</b><b class="o3">1</b><b class="o4">35</b><small>mask</small><b>255</b><b>255</b><b>255</b><b>0</b><small>AND</small><b class="n1">?</b><b class="n2">?</b><b class="n3">?</b><b class="n4">?</b></div><div class="mv-out my">my network: 192.168.1.0</div><div class="gos"><div class="go0 g1">📺 same network</div><div class="go0 g2">🏠 router</div></div>`,
      css: `.gr0 { display: grid; grid-template-columns: 2.8rem repeat(4, 1fr); gap: .4rem; align-items: center; } .gr0 b { text-align: center; padding: .4rem 0; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); font: 700 .98rem var(--mono); } .n1, .n2, .n3, .n4 { border-width: 2px !important; } .my { margin: .9rem 0; text-align: center; } .gos { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; } .go0 { text-align: center; padding: .9rem .3rem; border: 2px dashed var(--muted); border-radius: 12px; font-weight: 700; font-size: .95rem; }`,
      lang: 'js', code: "const network = (a, mask) => (a & mask) >>> 0;\nif (network(to, mask) === network(me, mask)) {\n  sendTo(to);\n} else {\n  sendTo(gateway);\n}",
      steps: [
        { say: 'Your laptop is `192.168.1.20/24`. It has a packet for `192.168.1.35`. Where should the frame go?', on: ['.o1', '.o2', '.o3', '.o4'] },
        { say: 'AND with the mask. A mask byte of 255 is eight ones, so it keeps the byte. A byte of 0 clears it.', lines: [1], text: { '.n1': '192', '.n2': '168', '.n3': '1', '.n4': '0' }, on: ['.n1', '.n2', '.n3', '.n4'] },
        { say: 'The result is the same as my own network. The device is **here**: send the frame straight to it.', lines: [2, 3], set: { '.g1': 'background:var(--accent-soft);border-style:solid' }, on: ['.my', '.g1'] },
        { say: 'The next packet is for GitHub Pages.', set: { '.g1': 'background:transparent;border-style:dashed' }, text: { '.o1': '185', '.o2': '199', '.o3': '108', '.o4': '153', '.n1': '?', '.n2': '?', '.n3': '?', '.n4': '?' }, on: ['.o1', '.o2', '.o3', '.o4'] },
        { say: 'The same AND gives another network.', lines: [1], text: { '.n1': '185', '.n2': '199', '.n3': '108', '.n4': '0' }, on: ['.n1', '.n2', '.n3', '.n4'] },
        { say: 'So it is somewhere else, and the laptop does not need to know where. The frame goes to the router; the IP packet inside still says 185.199.108.153.', lines: [4, 5], set: { '.g2': 'background:var(--accent-soft);border-style:solid' }, on: ['.g2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What kind of address is it?', task: 'Some ranges have a fixed meaning.',
        groups: [['priv', 'Private'], ['loop', 'This computer'], ['pub', 'Public']],
        items: [
          ['`192.168.1.20`', 'priv', 'In 192.168.0.0/16. A typical home address.'],
          ['`127.0.0.1`', 'loop', 'Loopback, also called localhost.'],
          ['`185.199.108.153`', 'pub', 'GitHub Pages: reachable from everywhere.'],
          ['`10.4.0.7`', 'priv', 'In 10.0.0.0/8, common in companies.'],
          ['`::1`', 'loop', 'The loopback address of IPv6.'],
        ] },
      { kind: 'sort', title: 'Here, or through the router?', task: 'Your laptop is `192.168.1.20/24`. Where does it send a packet for…',
        groups: [['here', 'Straight there'], ['gw', 'To the router']],
        items: [
          ['`192.168.1.200`', 'here', 'The first 24 bits are the same: 192.168.1.'],
          ['`192.168.2.20`', 'gw', 'The third byte is different, and /24 counts it.'],
          ['`8.8.8.8`', 'gw', 'Another network, somewhere on the internet.'],
          ['`192.168.1.1`', 'here', 'In the same network. Often this is the router itself.'],
          ['`10.0.0.5`', 'gw', 'It is private too, but not in this network.'],
        ] },
    ],
  },

  net09: {
    motion: {
      title: 'Why the old address lives on', before: 'Caches and the TTL',
      html: `<div class="mv-out dq-t">12:00</div><div class="dq-b dq-s"><small>The real record, at the name server</small><b class="dq-r">203.0.113.10</b><span>TTL 3600</span></div><div class="dq-b dq-c"><small>The cache of the resolver</small><b class="dq-k">empty</b><span class="dq-l">–</span></div><div class="dq-b dq-v"><small>A visitor gets</small><b class="dq-g">…</b></div>`,
      css: `.dq-t { text-align: center; font: 700 1.3rem var(--mono); margin-bottom: .7rem; } .dq-b { display: grid; justify-items: center; gap: .15rem; padding: .55rem .6rem; margin-bottom: .55rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .dq-b b { font: 700 1.05rem var(--mono); } .dq-b span { font-size: .88rem; } .dq-c { border-style: dashed; }`,
      steps: [
        { say: 'Your site is at `203.0.113.10`. The record has a TTL of 3600 seconds: a cache may keep the answer for one hour.', on: ['.dq-s'] },
        { say: 'The first visitor of the hour. The cache is empty, so the resolver asks the name server and keeps the answer.', text: { '.dq-k': '203.0.113.10', '.dq-l': 'good until 13:00', '.dq-g': '203.0.113.10' }, on: ['.dq-c', '.dq-v'] },
        { say: 'At 12:20 you move the site and change the record. Nobody tells the cache.', text: { '.dq-t': '12:20', '.dq-r': '203.0.113.99', '.dq-g': '…' }, on: ['.dq-s'] },
        { say: 'At 12:40 the next visitor gets the answer from the cache. It is fast, and it is the **old** address.', text: { '.dq-t': '12:40', '.dq-g': '203.0.113.10' }, on: ['.dq-c', '.dq-v'] },
        { say: 'At 13:00 the hour is over. The cache throws the answer away.', text: { '.dq-t': '13:00', '.dq-k': 'empty', '.dq-l': '–', '.dq-g': '…' }, on: ['.dq-c'] },
        { say: 'The next visitor makes the resolver ask again, and now everybody gets the new address. With a TTL of 300, the wait would have been five minutes at most.', text: { '.dq-t': '13:05', '.dq-k': '203.0.113.99', '.dq-l': 'good until 14:05', '.dq-g': '203.0.113.99' }, on: ['.dq-c', '.dq-v'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'The first lookup of a name', task: 'No cache knows `gregory82gr.github.io` yet. Who is asked, and when?',
        items: [
          ['The laptop asks its recursive resolver', 'The laptop asks only one question.'],
          ['The resolver asks a root server, and learns who knows `.io`', 'Names are read from the right. Start at the top of the tree.'],
          ['It asks a server of `.io`, and learns who knows `github.io`', 'One level down.'],
          ['It asks the authoritative server of `github.io`', 'This one has the record itself.'],
          ['The resolver keeps the answer in its cache and sends it to the laptop', 'The next visitor will not need the walk.'],
        ] },
      { kind: 'sort', title: 'Which record?', task: 'What do you put into DNS for this?',
        groups: [['a', 'A'], ['aaaa', 'AAAA'], ['cname', 'CNAME'], ['mx', 'MX']],
        items: [
          ['`example.com` is at 203.0.113.10', 'a', 'A holds an IPv4 address.'],
          ['`www.example.com` is another name for `example.com`', 'cname', 'CNAME points to a name, not to an address.'],
          ['Mail for `example.com` goes to `mail.example.com`', 'mx', 'MX names the mail servers.'],
          ['`example.com` is at 2001:db8::10', 'aaaa', 'Four times A: an IPv6 address is four times as long.'],
        ] },
    ],
  },

  net04: {
    motion: {
      title: 'Two counters agree', before: 'Why the first number is random',
      html: `<div class="two0"><div class="sd0 p1"><b>💻 Client</b><small>my next byte</small><span class="x1">1000</span><small>I expect from you</small><span class="x2">?</span></div><div class="sd0 p2"><b>🖥️ Server</b><small>my next byte</small><span class="y1">5000</span><small>I expect from you</small><span class="y2">?</span></div></div><div class="mv-out sg">…</div>`,
      css: `.two0 { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; } .sd0 { display: grid; justify-items: center; gap: .15rem; padding: .8rem .3rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); } .sd0 span { font: 700 1.15rem var(--mono); padding: .1rem .5rem; border-radius: 6px; margin-bottom: .3rem; } .sg { margin-top: 1rem; min-height: 4.4rem; display: grid; place-items: center; text-align: center; white-space: pre-line; font: 700 .92rem/1.6 var(--mono); }`,
      steps: [
        { say: 'Each side counts its own bytes, and starts at its own number. We use 1000 and 5000 here. The real ones are random and 32 bits long.', on: ['.x1', '.y1'] },
        { say: '**SYN:** “my numbers start at 1000”. The server now expects 1001, because a SYN uses up one number.', text: { '.sg': '→ SYN\nseq 1000', '.x1': '1001', '.y2': '1001' }, on: ['.sg', '.y2'] },
        { say: '**SYN-ACK:** one segment with two messages. “Mine start at 5000”, and “I got yours, I expect 1001”.', text: { '.sg': '← SYN, ACK\nseq 5000, ack 1001', '.y1': '5001', '.x2': '5001' }, on: ['.sg', '.x2'] },
        { say: '**ACK:** “I got yours too”. Now each side knows that the other one has its number. That is why it takes three messages.', text: { '.sg': '→ ACK\nseq 1001, ack 5001' }, on: ['.sg'] },
        { say: 'The client sends 101 bytes: numbers 1001 to 1101. A plain ACK used no number, so the data starts at 1001.', text: { '.sg': '→ 101 bytes\nseq 1001, ack 5001', '.x1': '1102' }, on: ['.sg', '.x1'] },
        { say: 'The answer says `ack 1102`: **the next byte that I expect**. So everything up to 1101 has arrived.', text: { '.sg': '← ACK\nseq 5001, ack 1102', '.y2': '1102' }, on: ['.sg', '.y2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which flag?', task: 'Read what each segment wants to say.',
        groups: [['syn', 'SYN'], ['ack', 'ACK'], ['fin', 'FIN'], ['rst', 'RST']],
        items: [
          ['“Let’s open a connection. My numbers start here.”', 'syn', 'Only at the start.'],
          ['“I have all the bytes before this number.”', 'ack', 'On in every segment after the first SYN of a normal connection.'],
          ['“I have nothing more to send.”', 'fin', 'A polite end, after all the data.'],
          ['“Nothing listens on this port. Stop.”', 'rst', 'The browser says “connection refused”.'],
        ] },
      { kind: 'gaps', title: 'Read a header safely', task: 'Bytes 0 to 1 hold the source port, bytes 4 to 7 the sequence number. Mind the sign bit.', lang: 'js',
        code: "const sourcePort = (b[0] [[<<]] 8) | b[1];\n\nconst seq = ((b[4] << [[24]]) | (b[5] << 16)\n  | (b[6] << 8) | b[7]) [[>>> 0]];\n\nconst headerBytes = (b[12] >> 4) * [[4]];", extra: ['>>', '32', '>> 0'],
        hints: ['Move the first byte eight places to the left.', 'The first of four bytes moves the furthest.', 'Read the 32 bits without a sign.', 'The data offset counts words of 32 bits.'] },
    ],
  },

  net05: {
    motion: {
      title: 'Two messages, three pieces', before: 'Exercises',
      html: `<div class="snd0"><small>The sender writes</small><div class="rr0"><code>HELLO⏎</code><code>BYE⏎</code></div></div><div class="snd0"><small>One data event</small><b class="ch0">…</b></div><div class="snd0 bf"><small>buffer</small><b class="bu0">(empty)</b></div><div class="mv-out ms0">messages: none</div>`,
      css: `.snd0 { min-height: 3.6rem; padding: .4rem .8rem; margin-bottom: .5rem; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); } .snd0 small { display: block; } .snd0 b, .snd0 code { font: 700 1rem/1.6 var(--mono); } .snd0 code { background: none; border: 0; padding: 0; color: inherit; } .rr0 { display: flex; gap: 1.2rem; } .bf { border: 2px dashed var(--muted); } .ms0 { text-align: center; font-weight: 700; }`,
      lang: 'js', code: "let buffer = '';\nsocket.setEncoding('utf8');\nsocket.on('data', (chunk) => {\n  buffer += chunk;\n  const lines = buffer.split('\\n');\n  buffer = lines.pop();\n  lines.forEach(show);\n});",
      steps: [
        { say: 'One program writes two messages. Each ends with a new line, shown here as ⏎.', on: ['.rr0'] },
        { say: 'TCP keeps the bytes and their order, but not the edges of the writes. The first piece is only `HEL`.', lines: [3], text: { '.ch0': 'HEL' }, on: ['.ch0'] },
        { say: 'There is no ⏎ yet, so there is no whole message. Keep the piece in a buffer and wait.', lines: [4, 5, 6], text: { '.bu0': 'HEL' }, on: ['.bu0'] },
        { say: 'The next piece has the end of one message **and** the start of the other. Add it to the buffer.', lines: [4], text: { '.ch0': 'LO⏎B', '.bu0': 'HELLO⏎B' }, on: ['.ch0', '.bu0'] },
        { say: 'Split at ⏎. The part before it is a whole message. The last part stays in the buffer.', lines: [5, 6, 7], text: { '.bu0': 'B', '.ms0': 'messages: HELLO' }, on: ['.bu0', '.ms0'] },
        { say: 'The third piece completes the second message. Every protocol on TCP needs such a rule for where a message ends.', lines: [4, 5, 6, 7], text: { '.ch0': 'YE⏎', '.bu0': '(empty)', '.ms0': 'messages: HELLO, BYE' }, on: ['.ch0', '.ms0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Whom does it protect?', task: 'TCP slows down for two different reasons.',
        groups: [['flow', 'Flow control: the receiver'], ['cong', 'Congestion control: the network']],
        items: [
          ['The window field in every ACK', 'flow', 'It says how much room the receiver has.'],
          ['`cwnd`, which the sender guesses', 'cong', 'It is not in any header.'],
          ['Slow start', 'cong', 'It looks for the capacity of the path.'],
          ['“Window 0: my program is still reading”', 'flow', 'The receiver closes the window.'],
          ['After three duplicate ACKs, send half as much', 'cong', 'A loss is a sign of a full queue.'],
        ] },
      { kind: 'order', title: 'Rescue a lost segment', task: 'Segment 3 of 6 is lost on the way.',
        items: [
          ['Segments 1 and 2 arrive, and the receiver expects number 3', 'Before the gap, all is normal.'],
          ['Segments 4, 5 and 6 arrive, and each brings the same ACK: “I expect 3”', 'There is a gap. What can the receiver say?'],
          ['The sender counts three duplicate ACKs', 'Three signs. It does not need to wait for the timer.'],
          ['The sender sends segment 3 again', 'It knows now what is missing.'],
          ['One ACK covers everything up to segment 6', 'The gap is filled, and 4 to 6 were there already.'],
        ] },
    ],
  },

  net06: {
    motion: {
      title: 'A lost piece of a call', before: 'Why the web needed something new',
      html: `<div class="rowa"><small>On the way (one piece every 20 ms)</small><div class="ps"><i class="pc a1">1</i><i class="pc a2">2</i><i class="pc a3">3</i><i class="pc a4">4</i><i class="pc a5">5</i></div></div><div class="rowa r1"><small>TCP gives the program</small><div class="ps"><i class="pc t1">1</i><i class="pc t2">2</i><i class="pc t3">3</i><i class="pc t4">4</i><i class="pc t5">5</i></div></div><div class="rowa r2"><small>UDP gives the program</small><div class="ps"><i class="pc u1">1</i><i class="pc u2">2</i><i class="pc u3">–</i><i class="pc u4">4</i><i class="pc u5">5</i></div></div><div class="mv-out ru">…</div>`,
      css: `.rowa { margin-bottom: .8rem; } .ps { display: flex; gap: .4rem; margin-top: .2rem; } .pc { width: 2.6rem; height: 2.6rem; display: grid; place-items: center; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); font: 700 1.05rem var(--font); } .r1 .pc, .r2 .pc { opacity: .12; background: var(--accent-soft); } .ru { text-align: center; }`,
      steps: [
        { say: 'A voice call cuts the sound into small pieces. Pieces 1 and 2 arrive, and both ways can play them.', set: { '.t1': 'opacity:1', '.t2': 'opacity:1', '.u1': 'opacity:1', '.u2': 'opacity:1' }, text: { '.ru': 'both play' }, on: ['.a1', '.a2'] },
        { say: 'Piece 3 is lost on the way.', set: { '.a3': 'opacity:.35;border-style:dashed' }, text: { '.ru': '3 is lost' }, on: ['.a3'] },
        { say: 'Pieces 4 and 5 arrive. **UDP** hands them over at once. The program hides the small gap.', set: { '.u3': 'opacity:1;background:transparent;border-style:dashed', '.u4': 'opacity:1', '.u5': 'opacity:1' }, text: { '.ru': 'UDP: 20 ms are missing' }, on: ['.u3', '.u4', '.u5'] },
        { say: '**TCP** has 4 and 5 too, but it promised the right order. It keeps them back until 3 has been sent again. The call is silent.', text: { '.ru': 'TCP: waits a round trip or more' }, on: ['.t3', '.t4', '.t5'] },
        { say: 'Then all three come together, and too late to be heard in time. For a file, this is exactly what you want. For a call, it is not.', set: { '.a3': 'opacity:1;border-style:solid', '.t3': 'opacity:1', '.t4': 'opacity:1', '.t5': 'opacity:1' }, text: { '.ru': 'TCP: complete, but late' }, on: ['.t3', '.t4', '.t5'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'TCP or UDP underneath?', task: 'Think about what each one needs most.',
        groups: [['tcp', 'TCP'], ['udp', 'UDP']],
        items: [
          ['A normal, short DNS question', 'udp', 'One small packet each way. A handshake would cost more than the question.'],
          ['HTTP/2', 'tcp', 'With TLS in between.'],
          ['HTTP/3', 'udp', 'QUIC runs over UDP and adds the reliable part itself.'],
          ['A video call', 'udp', 'A late piece is a useless piece.'],
          ['An SSH session', 'tcp', 'Every letter has to arrive, in order.'],
        ] },
      { kind: 'sort', title: 'One packet is lost', task: 'Three files are on the way: A, B and C. The lost packet carried a part of A.',
        groups: [['h2', 'HTTP/2 over TCP'], ['h3', 'HTTP/3 over QUIC']],
        items: [
          ['B and C wait too, although their bytes have arrived', 'h2', 'TCP sees one stream of bytes, not three files.'],
          ['Only A waits', 'h3', 'Every file has its own stream.'],
          ['The operating system resends the bytes', 'h2', 'TCP lives in the system.'],
          ['The browser’s own code resends the data, in a packet with a new number', 'h3', 'QUIC lives in the application, and never uses a packet number twice.'],
        ] },
    ],
  },

  net07: {
    motion: {
      title: 'A secret in front of everybody', before: 'Certificates and the chain of trust',
      html: `<div class="two0"><div class="sd0 p1"><b>💻 Browser</b><small>secret</small><span class="x1">a = ?</span><small>result</small><span class="x2">?</span></div><div class="sd0 p2"><b>🖥️ Server</b><small>secret</small><span class="y1">b = ?</span><small>result</small><span class="y2">?</span></div></div><div class="ear"><small>👂 Everybody on the path sees</small><b class="see">g = 5, p = 23</b></div>`,
      css: `.two0 { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; } .sd0 { display: grid; justify-items: center; gap: .15rem; padding: .8rem .3rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); } .sd0 span { font: 700 1.1rem var(--mono); padding: .1rem .5rem; border-radius: 6px; margin-bottom: .3rem; } .ear { margin-top: 1rem; min-height: 4.6rem; display: grid; align-content: center; justify-items: center; text-align: center; border: 2px dashed var(--muted); border-radius: 12px; } .see { font: 700 .95rem/1.6 var(--mono); }`,
      lang: 'js', code: "// BigInt: % is the rest of a division\nconst A = 5n ** a % 23n;\nconst B = 5n ** b % 23n;\n\nconst inBrowser = B ** a % 23n;\nconst onServer  = A ** b % 23n;",
      steps: [
        { say: 'The idea with small numbers. Both sides use the same two **public** numbers: g = 5 and p = 23.', on: ['.ear'] },
        { say: 'Each side picks a random number and tells it to nobody.', text: { '.x1': 'a = 6', '.y1': 'b = 15' }, on: ['.x1', '.y1'] },
        { say: 'Each side sends only a result: 5 to the power of its secret, and of that the rest when divided by 23. Everybody may see these.', lines: [2, 3], text: { '.see': 'g = 5, p = 23, A = 8, B = 19' }, on: ['.see'] },
        { say: 'Now each side uses **its own secret** with the other’s public value.', lines: [5, 6], text: { '.x2': '19⁶ mod 23', '.y2': '8¹⁵ mod 23' }, on: ['.x2', '.y2'] },
        { say: 'Both get 2, because (5ᵃ)ᵇ and (5ᵇ)ᵃ are the same. The number 2 never travelled.', text: { '.x2': '2', '.y2': '2' }, on: ['.x2', '.y2'] },
        { say: 'With 23, a listener can try all the secrets in a moment. TLS uses about 2²⁵¹ possible secrets on a curve such as X25519. No known method on today’s computers can find the right one.', on: ['.ear'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Who can see it?', task: 'You open a page over HTTPS. What does the owner of the café’s Wi-Fi see?',
        groups: [['see', 'They can see it'], ['hid', 'It is hidden']],
        items: [
          ['The IP address of the server', 'see', 'Routers need it.'],
          ['The text of the page', 'hid', 'It is encrypted data.'],
          ['The path after the domain, `/health/symptoms`', 'hid', 'It is inside the encrypted request.'],
          ['The site’s name in the ClientHello, without ECH', 'see', 'The SNI is sent in the clear.'],
          ['Your password in a form', 'hid', 'It is in the encrypted body.'],
          ['About how much data you load', 'see', 'Encryption does not hide sizes and times.'],
        ] },
      { kind: 'order', title: 'The TLS 1.3 handshake', task: 'The TCP connection is open.',
        items: [
          ['ClientHello, with the client’s key share', 'The client begins, and guesses the method.'],
          ['ServerHello, with the server’s key share', 'Now both sides have both public values.'],
          ['Both sides compute the same secret', 'From here on, messages can be encrypted.'],
          ['The server sends its certificate and a signature, encrypted', 'A secret with whom? The server has to prove who it is.'],
          ['The browser checks them and sends its Finished message', 'Is the name right? Is the signature right?'],
          ['The first HTTP request goes out, encrypted', 'All is checked.'],
        ] },
    ],
  },

  net08: {
    motion: {
      title: 'The life of a cached file', before: 'Exercises',
      html: `<div class="clk mv-out">12:00</div><div class="two0"><div class="sd0 p1"><b>💻 Cache</b><span class="k1">empty</span><small class="k2">–</small></div><div class="sd0 p2"><b>🖥️ Server</b><span class="s1">version “v1”</span><small>style.css</small></div></div><div class="mv-out sg">…</div>`,
      css: `.clk { text-align: center; font-weight: 700; margin-bottom: .8rem; } .two0 { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; } .sd0 { display: grid; justify-items: center; gap: .3rem; padding: .8rem .3rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); text-align: center; } .sd0 span { font: 700 .92rem var(--mono); } .sg { margin-top: .9rem; min-height: 6rem; display: grid; place-items: center; text-align: center; white-space: pre-line; font: 700 .88rem/1.6 var(--mono); }`,
      steps: [
        { say: 'The first request for `style.css`. The answer says how long the copy is good, and gives it a label: the **ETag**.', text: { '.sg': '← 200 OK · 24 KB\nCache-Control: max-age=600\nETag: "v1"', '.k1': 'version “v1”', '.k2': 'fresh until 12:10' }, on: ['.sg', '.k1'] },
        { say: 'Five minutes later, the page needs it again. The copy is fresh, so there is no request.', text: { '.clk': '12:05', '.sg': 'no request' }, on: ['.p1', '.sg'] },
        { say: 'After ten minutes, the copy is **stale**. That does not mean wrong. The browser asks: “I have v1. Is it still good?”', text: { '.clk': '12:20', '.k2': 'stale', '.sg': '→ GET /style.css\nIf-None-Match: "v1"' }, on: ['.k2', '.sg'] },
        { say: 'It has not changed. The answer is **304** with no body: a round trip, but no 24 KB. The copy is fresh again.', text: { '.sg': '← 304 Not Modified\nno body', '.k2': 'fresh until 12:30' }, on: ['.sg', '.k2'] },
        { say: 'At 12:25 you publish a new version. The browser cannot know, and it uses the old copy until 12:30.', text: { '.clk': '12:25', '.s1': 'version “v2”', '.sg': 'no request' }, on: ['.s1', '.p1'] },
        { say: 'After that it asks again. Now the label is different, so the server sends the whole new file.', text: { '.clk': '12:40', '.sg': '→ If-None-Match: "v1"\n← 200 OK · 24 KB\nETag: "v2"', '.k1': 'version “v2”', '.k2': 'fresh until 12:50' }, on: ['.sg', '.k1'] },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'Write a request by hand', task: 'Ask for the page `/CssSchool/` with HTTP/1.1, and say that you will close the connection.', lang: 'sh',
        code: '[[GET]] /CssSchool/ [[HTTP/1.1]]\n[[Host]]: gregory82gr.github.io\n[[Connection]]: close\n[[(an empty line)]]', extra: ['Location', 'POST', '(the body)'],
        hints: ['The method for reading.', 'The version comes last on the first line.', 'Many sites share one address. Which one do you want? HTTP/1.1 requires this header.', 'With `close`, the server ends it after the answer.', 'How does the server know that the headers are over?'] },
      { kind: 'sort', title: 'Choose the cache rule', task: 'What should `Cache-Control` say?',
        groups: [['year', 'max-age=31536000, immutable'], ['nc', 'no-cache'], ['ns', 'no-store']],
        items: [
          ['`app.3f9a1c.js`, with a new name for each version', 'year', 'This name will never have other content.'],
          ['`index.html`, which must always be the newest', 'nc', 'Keep it, but ask before each use. Often the answer is a short 304.'],
          ['A page with a bank statement', 'ns', 'It should not stay on any disk.'],
          ['A font whose file never changes', 'year', 'Ask once, use it for a year.'],
        ] },
    ],
  },

  /* ---------- Part T · Inside the data ---------- */
  sql10: {
    motion: {
      title: 'Down two trees to one row', before: 'Ask SQLite what it is going to do',
      html: `<div class="kj-t"><small>The index on day</small><div class="kj-r"><b class="kj-i1">… 07-08 …</b></div><div class="kj-r"><b class="kj-i2">07-01 … 07-04</b><b class="kj-i3">07-05 … 07-08</b></div></div><div class="kj-t"><small>The table, sorted by id</small><div class="kj-r"><b class="kj-t1">… 500 …</b></div><div class="kj-r"><b class="kj-t2">1 … 500</b><b class="kj-t3">501 … 1000</b></div></div><div class="mv-out kj-out">WHERE day = '2027-07-04'</div><p class="kj-c">Pages read: <b class="kj-n">0</b></p>`,
      css: `& { width: min(23rem, 78vw); margin: 0 auto; display: grid; gap: .7rem; } .kj-t { display: grid; gap: .45rem; padding: .6rem .7rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .kj-r { display: flex; justify-content: center; gap: .6rem; } .kj-r b { font: 700 .8rem var(--mono); padding: .4rem .5rem; border: 2px solid var(--line); border-radius: 8px; } .kj-out { text-align: center; font: 700 .82rem var(--mono); } .kj-c { text-align: center; margin: 0; }`,
      steps: [
        { say: 'The search is for one day. The index is a tree that is sorted by day. It begins at the top page.', text: { '.kj-n': '1' }, on: ['.kj-i1'] },
        { say: '4 July comes before 8 July, so the way goes to the left. The leaf holds the days, and the id of each row.', text: { '.kj-n': '2' }, on: ['.kj-i2'] },
        { say: 'The entry says: 2027-07-04, id 730. The index knows no more about this ticket.', text: { '.kj-out': '2027-07-04 → id 730' }, on: ['.kj-out'] },
        { say: 'So SQLite goes to the second tree, the table. Again it begins at the top.', text: { '.kj-n': '3' }, on: ['.kj-t1'] },
        { say: '730 is more than 500, so the way goes to the right. There is the whole row.', text: { '.kj-n': '4', '.kj-out': '730 | 2027-07-04 | Kea | 2 | 13' }, on: ['.kj-t3'] },
        { say: 'If you want only the day, the id or their number, the second trip is not needed. This is a **covering index**.', text: { '.kj-n': '2', '.kj-out': 'SELECT COUNT(*) …' }, on: ['.kj-i2'] },
        { say: 'And without an index? Then SQLite reads **every** leaf of the table. Here there are two, in a large table a hundred thousand.', text: { '.kj-n': 'all', '.kj-out': 'SCAN tickets' }, on: ['.kj-t2', '.kj-t3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Can the index help?', task: 'There is one index: `CREATE INDEX t ON tickets (island, price)`. Can SQLite jump to the right place in it?',
        groups: [['y', 'It jumps'], ['n', 'It must read everything']],
        items: [
          ["`WHERE island = 'Kea'`", 'y', 'The index is sorted by island first.'],
          ['`WHERE price = 20`', 'n', 'The price 20 is spread over all islands.'],
          ["`WHERE island = 'Kea' AND price < 20`", 'y', 'First the island, then the cheap ones, which stand at the beginning.'],
          ["`WHERE lower(island) = 'kea'`", 'n', 'The tree knows the island, and not the result of `lower`.'],
          ["`WHERE island LIKE '%ea'`", 'n', 'The beginning of the word is missing.'],
        ] },
      { kind: 'order', title: 'One row through an index', task: 'SQLite looks for a day. What does it read, one after the other?',
        items: [
          ['The root page of the index', 'Every search in a tree begins at the top.'],
          ['A leaf of the index', 'Here stand the day and the id.'],
          ['The root page of the table', 'With the id, a second search begins.'],
          ['A leaf of the table', 'Here is the whole row.'],
        ] },
    ],
  },

  git10: {
    motion: {
      title: 'The second commit costs little', before: 'One changed letter changes everything after it',
      html: `<div class="ob-g"><div class="ob-r"><small>commit</small><b class="ob-c1">6447e48</b><b class="ob-c2 ob-n">a92bc8d</b></div><div class="ob-r"><small>tree</small><b class="ob-t1">1c021c1</b><b class="ob-t2 ob-n">8e0f3b7</b></div><div class="ob-r"><small>blob</small><b class="ob-h">c030e00</b><b class="ob-s1">433e28e</b><b class="ob-s2 ob-n">9d1c6aa</b></div></div><p class="ob-p">main → <b class="ob-m">6447e48</b></p><div class="mv-out ob-o">index.html, style.css</div>`,
      css: `.ob-g { display: grid; gap: .6rem; } .ob-r { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .5rem; } .ob-r small { flex: 0 0 3.6rem; } .ob-r b { padding: .4rem .5rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); font: 700 .84rem var(--mono); } .ob-n { opacity: 0; } .ob-p { margin: .7rem 0; text-align: center; font-family: var(--mono); } .ob-o { text-align: center; }`,
      steps: [
        { say: 'The first commit. Two files, so two blobs. One tree holds their names, and one commit leads to the tree.', on: ['.ob-c1', '.ob-t1', '.ob-h', '.ob-s1'] },
        { say: 'You change `style.css`. `git add` writes one new blob. The old one stays.', set: { '.ob-s2': 'opacity:1' }, text: { '.ob-o': 'git add style.css' }, on: ['.ob-s2'] },
        { say: '`git commit` writes a new tree. It holds the new id for `style.css`, and the **old** one for `index.html`.', set: { '.ob-t2': 'opacity:1' }, text: { '.ob-o': 'index.html → c030e00, style.css → 9d1c6aa' }, on: ['.ob-t2', '.ob-h', '.ob-s2'] },
        { say: 'Then the commit. In it are the id of the new tree, and the id of its parent.', set: { '.ob-c2': 'opacity:1' }, text: { '.ob-o': 'parent 6447e48' }, on: ['.ob-c2', '.ob-c1'] },
        { say: 'At last, the file of the branch gets the new id. Everything old is still there: three new objects, and a line that was written again.', text: { '.ob-m': 'a92bc8d', '.ob-o': 'main has moved' }, on: ['.ob-m'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does it stand?', task: 'In which object do you find this?',
        groups: [['b', 'blob'], ['t', 'tree'], ['c', 'commit']],
        items: [
          ['The text of `index.html`', 'b', 'A blob is the content of a file.'],
          ['The name `index.html`', 't', 'A tree is a folder, and folders have the names.'],
          ['The message “Add a menu”', 'c', 'It belongs to the whole step.'],
          ['The id of the commit before', 'c', 'So the history is a chain.'],
          ['That `app` is a folder in the project', 't', 'The entry leads to another tree.'],
          ['Who did it, and when', 'c', 'With a name, an email address and a time.'],
        ] },
      { kind: 'order', title: 'From HEAD to the text', task: 'Git shows `index.html` as it is in the last commit. What does it read, one after the other?',
        items: [
          ['The file `HEAD`', 'On which branch are we?'],
          ['The file of the branch', 'There is one id in it.'],
          ['The commit', 'It leads to one tree.'],
          ['The tree', 'Here it finds the name `index.html`.'],
          ['The blob', 'Here is the text.'],
        ] },
    ],
  },
});
