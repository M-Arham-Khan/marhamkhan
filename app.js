/* ==========================================================================
   UPTIME.EXE — app.js
   Page interactions, case files, pixel art, and the lazy 3D rig loader.
   ========================================================================== */

/* ─────────────────────────────── EDIT ME ─────────────────────────────── */
const CONFIG = {
  github: "https://github.com/M-Arham-Khan",
  // Public email address; an "Email me" button appears when this is set.
  email: "marhamkhank@gmail.com",
  // LinkedIn profile URL; a LinkedIn button appears when this is set.
  linkedin: "https://www.linkedin.com/in/m-arham-khan/",
  availability: "Keeping production alive at iVolve Technologies",
};
/* ─────────────────────────────────────────────────────────────────────── */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const store = {
  get(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* private mode */ }
  },
};

/* ---------- Case-file content (all scope facts come from the résumé) ---------- */
const FILES = {
  edge: {
    fileNo: "FILE 01 / 06",
    category: "EDGE & NETWORK SECURITY",
    barPath: "C:\\work\\01_edge_security.log",
    title: "Six firewalls. One security posture.",
    summary: "I manage the edge across six enterprise firewall platforms and layer on WAF, VPN, NAT, and policy work — plus hands-on incident response when something gets through.",
    scope: [
      "Managed pfSense, OPNsense, FortiGate, Sophos, Cisco ASA, and Palo Alto Networks in production.",
      "Administered FortiWEB and Sophos native WAF for Layer 7 threat protection.",
      "Built and maintained firewall rule sets, NAT policies, and security policies across platforms.",
      "Deployed and maintained IPsec VPN tunnels for site-to-site and remote access connectivity.",
      "Deployed and operated Wazuh for centralized security monitoring, log analysis, and threat detection.",
      "Investigated compromises including cPanel File Manager exploits, WordPress plugin RCE, cryptomining, and SEO cloaking attacks.",
    ],
    stack: ["pfSense", "OPNsense", "FortiGate", "FortiWEB", "Sophos XG / XDR", "Cisco ASA", "Palo Alto Networks", "IPsec VPN", "Wazuh", "Cloudflare"],
    why: "Every service behind the edge inherits its security posture. The firewall is not a checkbox — it is the boundary that everything else trusts.",
  },
  cloud: {
    fileNo: "FILE 02 / 06",
    category: "VIRTUALIZATION & PRIVATE CLOUD",
    barPath: "C:\\work\\02_private_cloud.log",
    title: "Private cloud, rebuilt without breaking the network.",
    summary: "From VMware and Red Hat Virtualization to KVM, Proxmox, and OpenStack, I build and migrate the private cloud layer — including the software-defined network underneath.",
    scope: [
      "Deployed and managed VMware vCenter Server and vSphere environments.",
      "Engineered virtual networking with vSphere Standard Switch (VSS), vSphere Distributed Switch (VDS), and VMware NSX for micro-segmentation and secure multi-tenant environments.",
      "Administered Red Hat Virtualization (RHV) and migrated workloads to KVM using VLAN-aware bridges.",
      "Deployed Proxmox clusters integrated with Ceph.",
      "Performed infrastructure onboarding on OpenStack, with bare-metal provisioning using Ironic and MAAS.",
      "Worked with Linux bridges, Open vSwitch (OVS), and Open Virtual Network (OVN) inside OpenStack environments.",
    ],
    stack: ["VMware vCenter / vSphere", "VSS / VDS", "VMware NSX", "Red Hat Virtualization", "KVM", "Proxmox", "Ceph", "OpenStack", "Ironic", "MAAS"],
    why: "Migrations are mostly network problems wearing a server costume. If the virtual network is right, the move is boring — and boring is the goal.",
  },
  containers: {
    fileNo: "FILE 03 / 06",
    category: "CONTAINERS & DEVSECOPS",
    barPath: "C:\\work\\03_kubernetes_pipeline.log",
    title: "Kubernetes that ships safely.",
    summary: "I deploy OpenShift, OKD, and Kubernetes clusters, then wire in the DevSecOps pipeline that checks code before it reaches production.",
    scope: [
      "Deployed standalone OpenShift (SNO) and OKD clusters using both Installer-Provisioned and User-Provisioned Infrastructure (IPI and UPI).",
      "Integrated Ceph storage with clusters using OpenShift Data Foundation (ODF) and the Ceph Rook operator.",
      "Deployed Kubernetes clusters with kubeadm and k3s for lightweight and production-grade environments.",
      "Implemented DevSecOps and CI/CD pipelines for microservices using Jenkins, ArgoCD, SonarQube, and Trivy on Kubernetes.",
      "Worked with Docker, Helm, and Kubernetes Operators as part of the delivery stack.",
    ],
    stack: ["Kubernetes", "kubeadm", "k3s", "OpenShift", "OKD (IPI / UPI)", "Docker", "Helm", "Operators", "Jenkins", "ArgoCD", "SonarQube", "Trivy", "Ceph ODF / Rook"],
    why: "A cluster is easy to start and hard to trust. The pipeline, scanning, and storage layer are what turn a demo into a platform.",
  },
  observe: {
    fileNo: "FILE 04 / 06",
    category: "OBSERVABILITY & ALERTING",
    barPath: "C:\\work\\04_observability_stack.log",
    title: "Signals before the outage.",
    summary: "I run the observability stack that turns raw metrics and logs into alerts, reports, and tickets the right team can act on.",
    scope: [
      "Worked across Zabbix, Nagios, OpenSearch, Elasticsearch, Prometheus, Grafana, and Thanos.",
      "Used Thanos for long-term metrics storage.",
      "Handled housekeeping, alerting, and reporting across the monitoring stack.",
      "Integrated monitoring and alerting with Jira Service Management.",
      "Managed day-to-day observability operations as part of the production environment.",
    ],
    stack: ["Prometheus", "Grafana", "Thanos", "Zabbix", "Nagios", "Elasticsearch", "OpenSearch", "Jira Service Management"],
    why: "Dashboards are nice. An alert that reaches the right person with the right context is better. Observability earns its keep when it shortens the path from symptom to fix.",
  },
  comms: {
    fileNo: "FILE 05 / 06",
    category: "IDENTITY, MAIL & COLLABORATION",
    barPath: "C:\\work\\05_business_mail.log",
    title: "When email is business-critical.",
    summary: "I keep enterprise mail alive with high-availability Exchange, email threat protection, MFA, anti-spam, and open-source collaboration stacks.",
    scope: [
      "Deployed and operated on-premises Microsoft Exchange Server in Database Availability Groups (DAG) for high availability.",
      "Integrated Trend Micro Deep Discovery Email Inspector (DDEI) as a Smart Host for phishing, malware, and email threat protection.",
      "Implemented Cisco Duo MFA for Exchange services and Nextcloud.",
      "Administered Active Directory Domain Services and ADFS in multi-site environments for centralized identity and SSO.",
      "Deployed Nextcloud with Collabora Online, plus ManageEngine MDM with Secure Gateway for endpoint management.",
      "Deployed OpenDesk: Open-Xchange, Nextcloud, XWiki, Element (Matrix), Jitsi Meet, OpenProject, and Collabora Online.",
      "Operated Open-Xchange, Mailcow, and Zimbra; configured Rspamd; deployed SOGo and Z-Push, including a custom Open-Xchange + Z-Push integration for native mobile email sync.",
    ],
    stack: ["Exchange DAG", "Trend Micro DDEI", "Cisco Duo", "Active Directory", "ADFS", "Nextcloud", "Collabora Online", "OpenDesk", "Open-Xchange", "Mailcow", "Zimbra", "Rspamd", "SOGo", "Z-Push", "ManageEngine MDM", "3CX", "Asterisk"],
    why: "Mail is where identity, security, and uptime meet. When it stops, the business stops — so the boring details matter more than the shiny ones.",
  },
  dr: {
    fileNo: "FILE 06 / 06",
    category: "STORAGE & DISASTER RECOVERY",
    barPath: "C:\\work\\06_storage_dr.log",
    title: "Backups that actually come back.",
    summary: "I design storage and recovery paths across Ceph, SAN, Veeam, and high-availability file services — including multi-site replication for disaster recovery.",
    scope: [
      "Deployed Ceph distributed storage clusters and configured multi-site replication for disaster recovery.",
      "Mapped and mounted Ceph RBD raw block devices on Linux and Windows servers.",
      "Administered Inspur SAN, creating LUNs and mounting them on VMware vCenter / ESXi hosts and RHV nodes.",
      "Built NFS and Samba high-availability services with Pacemaker and Corosync for the control plane and DRBD for storage.",
      "Managed Veeam Backup & Replication for on-premises servers and Microsoft 365 data protection.",
      "Configured RAID using onboard, software, and hardware RAID controllers.",
    ],
    stack: ["Ceph", "Multi-site replication", "Ceph RBD", "Inspur SAN", "NFS / Samba", "Pacemaker / Corosync", "DRBD", "Veeam Backup & Replication", "RAID"],
    why: "A backup is only real when you can restore from it. I design storage around recovery, not just capacity.",
  },
};

/* ---------- Palette kits (shared by CSS, pixel art, and the 3D rig) ---------- */
const ACCENTS = [
  { name: "LIME", accent: "#c8f23f", soft: "#eaf8bf" },
  { name: "BUBBLEGUM", accent: "#ff7eb3", soft: "#ffd9e6" },
  { name: "TANGERINE", accent: "#ffa23d", soft: "#ffe2c4" },
];

const state = {
  motion: true,
  paletteIndex: 0,
  exploded: false,
  blueprint: false,
  modalOpen: false,
  currentFile: null,
  theater: false,
  menuOpen: false,
  rig: null,
  rigLoading: false,
  lastFocus: null,
  lastRigFocus: null,
  revealObserver: null,
};

/* ---------- Motion preference ---------- */
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function setMotion(on, { save = true } = {}) {
  state.motion = Boolean(on);
  document.documentElement.dataset.motion = state.motion ? "on" : "off";

  const toggle = $("#motionToggle");
  const label = $("#motionState");
  if (toggle) toggle.setAttribute("aria-pressed", String(state.motion));
  if (label) label.textContent = state.motion ? "ON" : "OFF";

  if (save) store.set("uptime-motion", state.motion ? "on" : "off");
  if (state.rig) state.rig.setMotion(state.motion);
  if (!state.motion) $$("[data-reveal]").forEach((el) => el.classList.add("is-in"));
}

/* ---------- Palette ---------- */
function applyAccent(index, { save = true } = {}) {
  const count = ACCENTS.length;
  state.paletteIndex = ((index % count) + count) % count;
  const kit = ACCENTS[state.paletteIndex];
  const root = document.documentElement;
  root.style.setProperty("--accent", kit.accent);
  root.style.setProperty("--accent-soft", kit.soft);
  if (save) store.set("uptime-palette", String(state.paletteIndex));

  updateHud();
  if (state.rig) state.rig.setAccent(kit.accent);
  renderAllArt();
  if (state.modalOpen && state.currentFile) {
    const modalArt = $("#modalArt");
    if (modalArt) renderArt(modalArt, state.currentFile);
  }
}

function updateHud() {
  const hud = $("#hudFlag");
  if (!hud) return;
  const name = ACCENTS[state.paletteIndex].name;
  if (state.blueprint) hud.textContent = `BLUEPRINT MODE · ${name}`;
  else if (state.exploded) hud.textContent = `EXPLODED VIEW · ${name}`;
  else hud.textContent = `RECOLOR: ${name}`;
}

/* ==========================================================================
   Pixel art — six original 160×80 canvases drawn at low resolution.
   ========================================================================== */
const P = {
  ink: "#131313",
  paper: "#f6f1e3",
  white: "#fffdf6",
  blue: "#2447ff",
  deepBlue: "#1026a8",
  cyan: "#4adde8",
  pink: "#ff6d9b",
  yellow: "#ffd43b",
  lime: "#c8f23f",
  violet: "#9b82ff",
  red: "#ff5a4e",
};

const ART_STYLE = {
  edge: { bg: "#dce6ff", dark: false },
  cloud: { bg: "#2447ff", dark: true },
  containers: { bg: "#e9f9b8", dark: false },
  observe: { bg: "#ffd9e5", dark: false },
  comms: { bg: "#cff6f6", dark: false },
  dr: { bg: "#e3dcff", dark: false },
};

function px(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function box(ctx, x, y, w, h, fill, t = 3) {
  px(ctx, x, y, w, h, P.ink);
  if (t > 0) px(ctx, x + t, y + t, w - t * 2, h - t * 2, fill);
}

function pixelShield(ctx, cx, top, unit, fill, accent) {
  const rows = [
    [4, 6], [2, 10], [0, 14], [0, 14], [0, 14],
    [1, 12], [2, 10], [3, 8], [4, 6], [5, 4], [6, 2],
  ];
  const x0 = cx - 7 * unit;
  // outline
  rows.forEach(([off, w], i) => {
    px(ctx, x0 + (off - 1) * unit, top - unit + i * unit, (w + 2) * unit, unit + 1, P.ink);
  });
  // body
  rows.forEach(([off, w], i) => {
    px(ctx, x0 + off * unit, top + i * unit, w * unit, unit + 1, fill);
  });
  // highlight strip
  px(ctx, x0 + unit, top + 2 * unit, 2 * unit, 5 * unit, "rgba(255,255,255,.24)");
  // checkmark
  const check = [[-3, 5], [-2, 6], [-1, 7], [0, 6], [1, 5], [2, 4], [3, 3]];
  check.forEach(([dx, dy]) => {
    px(ctx, cx + dx * unit, top + dy * unit, unit + 1, unit + 1, accent);
  });
}

function pixelCloud(ctx, cx, top, unit, fill) {
  const rows = [[16, 8], [12, 16], [8, 24], [4, 32], [2, 36], [0, 40], [0, 40], [2, 36]];
  const x0 = cx - 20 * unit;
  rows.forEach(([off, w], i) => {
    px(ctx, x0 + (off - 1) * unit, top - unit + i * unit, (w + 2) * unit, unit + 1, P.ink);
  });
  rows.forEach(([off, w], i) => {
    px(ctx, x0 + off * unit, top + i * unit, w * unit, unit + 1, fill);
  });
}

function spark(ctx, x, y, size, fill) {
  px(ctx, x, y - size, size, size * 3, fill);
  px(ctx, x - size, y, size * 3, size, fill);
}

function drawPattern(ctx, W, style) {
  const dot = style.dark ? "rgba(255,253,246,.28)" : "rgba(19,19,19,.16)";
  for (let x = W - 58; x < W - 4; x += 8) {
    for (let y = 38; y < 76; y += 8) {
      if (x - (W - 64) + (y - 34) > 44) px(ctx, x, y, 3, 3, dot);
    }
  }
  for (let x = 6; x < 36; x += 8) {
    for (let y = 6; y < 30; y += 8) {
      if (x + y < 34) px(ctx, x, y, 3, 3, dot);
    }
  }
}

const ART = {
  edge(ctx, accent) {
    px(ctx, 0, 72, 160, 8, P.ink);
    px(ctx, 0, 74, 160, 4, accent);

    // little clouds + stars
    px(ctx, 10, 12, 22, 4, P.white); px(ctx, 14, 8, 14, 4, P.white); px(ctx, 32, 14, 14, 4, P.white);
    spark(ctx, 140, 10, 2, P.blue);
    px(ctx, 142, 30, 4, 4, P.yellow); px(ctx, 150, 40, 4, 4, P.accent || accent);

    // mortar wall
    box(ctx, 22, 30, 116, 42, P.pink, 3);
    [42, 51, 60].forEach((y) => px(ctx, 25, y, 110, 2, P.ink));
    [52, 84, 116].forEach((x) => { px(ctx, x, 33, 2, 9, P.ink); px(ctx, x, 53, 2, 7, P.ink); });
    [36, 68, 100, 130].forEach((x) => { px(ctx, x, 44, 2, 7, P.ink); px(ctx, x, 62, 2, 7, P.ink); });

    // shield
    pixelShield(ctx, 80, 10, 3, P.blue, accent);
    // shine + note
    px(ctx, 44, 76, 3, 3, P.ink);
  },

  cloud(ctx, accent) {
    // stars
    [[12, 12, 2], [140, 10, 2], [148, 42, 1.5], [8, 46, 1.5]].forEach(([x, y, s]) => spark(ctx, x, y, s, P.white));
    px(ctx, 24, 16, 3, 3, accent); px(ctx, 132, 26, 3, 3, accent); px(ctx, 18, 56, 3, 3, accent);

    pixelCloud(ctx, 80, 9, 3, P.white);

    // cables
    const starts = [42, 80, 118];
    starts.forEach((x) => px(ctx, x - 1, 36, 3, 12, P.ink));
    px(ctx, 40, 42, 4, 3, accent); px(ctx, 78, 42, 4, 3, accent); px(ctx, 116, 42, 4, 3, accent);

    // three racks
    const racks = [[26, P.white], [64, P.cyan], [102, P.pink]];
    racks.forEach(([x, fill], i) => {
      box(ctx, x, 46, 32, 26, fill, 3);
      px(ctx, x + 6, 52, 8, 4, i === 0 ? accent : P.ink);
      px(ctx, x + 18, 52, 7, 4, P.ink);
      px(ctx, x + 6, 60, 20, 3, P.ink);
      px(ctx, x + 6, 66, 12 + i * 2, 3, P.ink);
    });
  },

  containers(ctx, accent) {
    // crane
    box(ctx, 24, 8, 112, 8, P.yellow, 2);
    box(ctx, 30, 14, 8, 22, P.blue, 2);
    px(ctx, 111, 16, 3, 12, P.ink);
    box(ctx, 106, 28, 12, 8, accent, 2);
    px(ctx, 38, 30, 24, 2, P.ink);
    px(ctx, 54, 26, 8, 10, P.ink);
    // ground
    px(ctx, 22, 74, 116, 3, "rgba(19,19,19,.22)");
    // crates
    const ribs = (x, y, h) => { px(ctx, x + 10, y + 4, 2, h - 8, "rgba(19,19,19,.55)"); px(ctx, x + 22, y + 4, 2, h - 8, "rgba(19,19,19,.55)"); px(ctx, x + 34, y + 4, 2, h - 8, "rgba(19,19,19,.55)"); };
    box(ctx, 28, 50, 46, 24, P.cyan, 3); ribs(28, 50, 24);
    box(ctx, 84, 50, 46, 24, P.yellow, 3); ribs(84, 50, 24);
    box(ctx, 56, 26, 46, 24, P.pink, 3);
    px(ctx, 62, 32, 34, 12, P.ink);
    ctx.fillStyle = P.accentText || accent;
    ctx.font = "700 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("K8S", 79, 38.5);
    // sparkles
    spark(ctx, 140, 52, 2, P.ink);
    px(ctx, 144, 68, 4, 4, P.blue);
    px(ctx, 12, 18, 4, 4, P.blue);
  },

  observe(ctx, accent) {
    // monitor
    box(ctx, 32, 8, 96, 58, P.white, 3);
    px(ctx, 38, 14, 84, 40, P.ink);
    // chart grid
    px(ctx, 38, 28, 84, 1, "rgba(255,253,246,.13)");
    px(ctx, 38, 41, 84, 1, "rgba(255,253,246,.13)");
    // bars
    const heights = [12, 22, 16, 30, 20, 34, 14, 24];
    const colors = [P.cyan, accent, P.pink, P.yellow, P.cyan, accent, P.pink, P.yellow];
    heights.forEach((h, i) => px(ctx, 45 + i * 9.5, 51 - h, 6, h, colors[i]));
    px(ctx, 38, 52, 84, 2, "rgba(255,253,246,.35)");
    // signal line overlay
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(40, 27); ctx.lineTo(51, 27); ctx.lineTo(56, 20); ctx.lineTo(62, 34); ctx.lineTo(68, 17); ctx.lineTo(75, 30);
    ctx.lineTo(82, 24); ctx.lineTo(88, 28); ctx.lineTo(96, 21); ctx.lineTo(104, 30); ctx.lineTo(112, 23); ctx.lineTo(120, 23);
    ctx.stroke();
    // bezel details
    px(ctx, 112, 58, 6, 3, accent);
    // stand
    px(ctx, 72, 66, 16, 3, P.ink);
    box(ctx, 58, 69, 44, 6, P.blue, 2);
    // sparkles
    spark(ctx, 142, 18, 2, P.blue);
    px(ctx, 12, 52, 4, 4, P.yellow);
    px(ctx, 144, 60, 4, 4, accent);
    // side signal icon
    px(ctx, 8, 20, 4, 6, P.ink); px(ctx, 14, 16, 4, 10, P.blue);
  },

  comms(ctx, accent) {
    // gentle shadow
    px(ctx, 28, 72, 104, 3, "rgba(19,19,19,.2)");

    // alert badge
    box(ctx, 18, 8, 22, 14, P.yellow, 2);
    ctx.fillStyle = P.ink; ctx.font = "700 9px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("!", 29, 15);

    // signal bars
    [[128, 18, 5, P.blue], [134, 14, 9, P.blue], [140, 10, 13, accent], [146, 6, 17, P.blue]].forEach(([x, y, h, c]) => px(ctx, x, y, 3, h, c));

    // envelope
    const x = 34, y = 22, w = 92, h = 46;
    box(ctx, x, y, w, h, P.white, 3);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.lineJoin = "miter"; ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + w / 2, y + 24); ctx.lineTo(x + w - 4, y + 4);
    ctx.stroke();
    px(ctx, x + 4, y + h - 5, 24, 2, "rgba(19,19,19,.35)");
    px(ctx, x + w - 28, y + h - 5, 24, 2, "rgba(19,19,19,.35)");
    // seal
    box(ctx, 72, 40, 16, 16, P.pink, 2);
    px(ctx, 77, 44, 6, 2, P.ink); px(ctx, 77, 48, 6, 2, P.ink); px(ctx, 79, 52, 2, 2, P.ink);

    // stars
    spark(ctx, 14, 40, 2, P.blue);
    px(ctx, 140, 58, 4, 4, P.accent || accent);
    px(ctx, 12, 64, 4, 4, P.pink);
  },

  dr(ctx, accent) {
    // shadow
    px(ctx, 18, 74, 72, 3, "rgba(19,19,19,.2)");
    // three storage discs
    const layers = [[22, 18, P.white], [22, 36, P.cyan], [22, 54, P.pink]];
    layers.forEach(([x, y, fill], i) => {
      px(ctx, x + 4, y - 2, 60, 22, P.ink);
      px(ctx, x, y + 2, 68, 14, P.ink);
      px(ctx, x + 6, y + 1, 56, 16, fill);
      px(ctx, x + 2, y + 5, 64, 8, fill);
      px(ctx, x + 9, y + 3, 24, 2, "rgba(255,255,255,.55)");
      box(ctx, x + 47, y + 7, 10, 6, i === 1 ? accent : P.ink, 1);
    });

    // circular arrows
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.lineCap = "butt";
    ctx.beginPath(); ctx.arc(113, 40, 18, Math.PI * 1.08, Math.PI * 1.86); ctx.stroke();
    ctx.beginPath(); ctx.arc(113, 40, 18, Math.PI * 0.08, Math.PI * 0.86); ctx.stroke();
    // arrowheads
    px(ctx, 122, 15, 10, 5, accent); px(ctx, 127, 20, 5, 6, accent);
    px(ctx, 93, 53, 10, 5, accent); px(ctx, 93, 47, 5, 6, accent);
    // check
    px(ctx, 107, 37, 4, 4, accent); px(ctx, 111, 41, 4, 4, accent); px(ctx, 115, 37, 4, 4, accent); px(ctx, 119, 33, 4, 4, accent); px(ctx, 123, 29, 4, 4, accent);

    // sparkles
    spark(ctx, 142, 16, 2, P.blue);
    px(ctx, 8, 20, 4, 4, P.yellow);
    px(ctx, 146, 64, 4, 4, accent);
  },
};

function renderArt(canvas, id) {
  if (!canvas || !ART[id]) return;
  const style = ART_STYLE[id];
  const rect = canvas.getBoundingClientRect();
  const aspect = rect.height > 4 ? rect.width / rect.height : 2;
  const W = Math.max(160, Math.min(280, Math.round(80 * aspect)));
  canvas.width = W;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const accent = ACCENTS[state.paletteIndex].accent;
  P.accent = accent;
  P.accentText = accent;

  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, W, 80);
  drawPattern(ctx, W, style);
  ctx.save();
  ctx.translate(Math.round((W - 160) / 2), 0);
  ART[id](ctx, accent);
  ctx.restore();
}

function renderAllArt() {
  $$(".pixel-art").forEach((canvas) => {
    const id = canvas.dataset.art;
    if (id) renderArt(canvas, id);
  });
}

/* ==========================================================================
   Focus helpers + modal + theater
   ========================================================================== */
function getFocusable(container) {
  return $$('a[href], button:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])', container)
    .filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function trapFocus(event, container) {
  if (event.key !== "Tab") return;
  const items = getFocusable(container);
  if (!items.length) {
    event.preventDefault();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}

function buildModalContent(id) {
  const f = FILES[id];
  if (!f) return;
  $("#modalBarPath").textContent = f.barPath;
  const content = $("#modalContent");
  content.innerHTML = `
    <div class="modal-art">
      <canvas id="modalArt" width="160" height="80" aria-hidden="true"></canvas>
      <span class="modal-art__tag">${f.fileNo}</span>
    </div>
    <div class="modal-body">
      <p class="modal-kicker"><span>${f.fileNo}</span> ${f.category}</p>
      <h3 id="modalTitle">${f.title}</h3>
      <p class="modal-summary">${f.summary}</p>
      <h4>WHAT I'VE OWNED</h4>
      <ul class="modal-list">
        ${f.scope.map((item) => `<li>${item}</li>`).join("")}
      </ul>
      <h4>THE STACK</h4>
      <ul class="chip-list">
        ${f.stack.map((item) => `<li>${item}</li>`).join("")}
      </ul>
      <div class="modal-why">
        <strong>WHY IT MATTERS</strong>
        <p>${f.why}</p>
      </div>
    </div>`;
}

function openModal(id, trigger) {
  if (!FILES[id]) return;
  closeMobileNav();
  state.lastFocus = trigger || document.activeElement;
  state.currentFile = id;
  buildModalContent(id);

  const modal = $("#fileModal");
  modal.hidden = false;
  state.modalOpen = true;
  document.body.classList.add("modal-open");

  const scroll = $("#modalContent");
  if (scroll) scroll.scrollTop = 0;

  requestAnimationFrame(() => {
    const modalArt = $("#modalArt");
    if (modalArt) renderArt(modalArt, id);
    const win = $("#fileModalWindow");
    if (win) win.focus({ preventScroll: true });
  });
}

function closeModal() {
  if (!state.modalOpen) return;
  const modal = $("#fileModal");
  modal.hidden = true;
  state.modalOpen = false;
  state.currentFile = null;
  if (!state.theater) document.body.classList.remove("modal-open");
  const target = state.lastFocus;
  state.lastFocus = null;
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
}

function openTheater() {
  if (state.theater) return;
  closeMobileNav();
  state.lastRigFocus = document.activeElement;
  state.theater = true;
  document.body.classList.add("rig-theater", "modal-open");

  const win = $("#paintWindow");
  if (win) {
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-modal", "true");
    win.setAttribute("aria-label", "Reliability Rig, expanded view");
  }
  const close = $("#closeRigBtn");
  if (close) close.hidden = false;
  const help = $("#sceneHelp");
  if (help) help.textContent = "Drag to orbit · click a part to inspect · ESC to close";

  if (!state.rig && !state.rigLoading) initRig();

  requestAnimationFrame(() => {
    if (close) close.focus({ preventScroll: true });
    if (state.rig) state.rig.resize();
  });
}

function closeTheater() {
  if (!state.theater) return;
  state.theater = false;
  document.body.classList.remove("rig-theater");
  if (!state.modalOpen) document.body.classList.remove("modal-open");

  const win = $("#paintWindow");
  if (win) {
    win.removeAttribute("role");
    win.removeAttribute("aria-modal");
    win.removeAttribute("aria-label");
  }
  const close = $("#closeRigBtn");
  if (close) close.hidden = true;
  const help = $("#sceneHelp");
  if (help) help.textContent = "Drag to orbit · click a part to inspect · double-click to reset";

  if (state.rig) state.rig.resize();
  const target = state.lastRigFocus;
  state.lastRigFocus = null;
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
}

/* ==========================================================================
   3D rig lifecycle
   ========================================================================== */
const hotspotEls = new Map();

function positionHotspots(items) {
  const stage = $("#rigStage");
  if (!stage) return;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  if (!w || !h) return;

  const compact = w < 600;
  const marginX = compact ? 20 : 48;
  const marginTop = compact ? 22 : 20;
  const marginBottom = compact ? 48 : 48;
  const usableW = Math.max(1, w - marginX * 2);
  const usableH = Math.max(1, h - marginTop - marginBottom);

  for (const item of items) {
    const el = hotspotEls.get(item.id);
    if (!el) continue;
    if (item.visible === false) {
      el.style.visibility = "hidden";
      continue;
    }
    const nx = Math.min(1, Math.max(0, item.x));
    const ny = Math.min(1, Math.max(0, item.y));
    el.style.left = `${Math.round(marginX + nx * usableW)}px`;
    el.style.top = `${Math.round(marginTop + ny * usableH)}px`;
    el.style.visibility = "visible";
  }
}

function failRig(message) {
  const stage = $("#rigStage");
  if (stage) {
    stage.classList.remove("is-loading", "is-live", "has-rig");
    stage.classList.add("is-failed");
  }
  const help = $("#sceneHelp");
  if (help) help.textContent = message || "3D could not start on this device. The illustrated rig and case files still work.";
  const loader = $("#rigLoader");
  if (loader) loader.hidden = true;
}

async function initRig() {
  if (state.rig || state.rigLoading) return;
  const stage = $("#rigStage");
  const canvas = $("#rigCanvas");
  if (!stage || !canvas) return;

  if (!("WebGL2RenderingContext" in window)) {
    failRig("WebGL 2 is not available here. The illustrated rig and all case files still work.");
    return;
  }

  state.rigLoading = true;
  stage.classList.add("is-loading");

  try {
    const module = await import("./assets/rig.bundle.js");
    const rig = module.createRig({
      canvas,
      container: stage,
      motion: state.motion,
      accent: ACCENTS[state.paletteIndex].accent,
      onProject: positionHotspots,
      onHotspot: (id) => openModal(id, hotspotEls.get(id) || document.activeElement),
    });
    state.rig = rig;

    stage.classList.remove("is-loading", "is-failed");
    stage.classList.add("is-live", "has-rig");
    if (state.blueprint) {
      // Tools are hidden until the rig is live, so this is normally false on first boot.
      stage.classList.add("blueprint");
    }
  } catch (error) {
    console.error("Reliability Rig failed to start:", error);
    failRig("3D could not start on this device. The illustrated rig and all case files still work.");
  } finally {
    state.rigLoading = false;
  }
}

function scheduleRig() {
  const start = () => initRig();
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 900 });
  } else {
    window.setTimeout(start, 140);
  }
}

function handleTool(action, button) {
  if (action === "palette") {
    applyAccent(state.paletteIndex + 1);
    return;
  }
  const rig = state.rig;
  if (!rig) return;

  if (action === "reset") {
    rig.resetCamera();
  } else if (action === "explode") {
    state.exploded = rig.toggleExplode();
    button.setAttribute("aria-pressed", String(state.exploded));
    updateHud();
  } else if (action === "blueprint") {
    state.blueprint = !state.blueprint;
    rig.setBlueprint(state.blueprint);
    const stage = $("#rigStage");
    if (stage) stage.classList.toggle("blueprint", state.blueprint);
    button.setAttribute("aria-pressed", String(state.blueprint));
    updateHud();
  }
}

/* ==========================================================================
   Navigation, scroll, menu, config
   ========================================================================== */
function openMobileNav() {
  const nav = $("#mobileNav");
  const btn = $("#menuBtn");
  const header = $("#siteHeader");
  if (!nav || !btn || !header) return;
  nav.hidden = false;
  nav.style.top = `${Math.max(0, Math.round(header.getBoundingClientRect().bottom))}px`;
  btn.setAttribute("aria-expanded", "true");
  btn.textContent = "CLOSE";
  state.menuOpen = true;
}

function closeMobileNav() {
  if (!state.menuOpen) return;
  const nav = $("#mobileNav");
  const btn = $("#menuBtn");
  if (nav) nav.hidden = true;
  if (btn) {
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "MENU";
  }
  state.menuOpen = false;
}

function applyConfig() {
  const github = $("#githubCta");
  if (github && CONFIG.github) github.href = CONFIG.github;

  const cta = $("#contactCta");
  if (cta && CONFIG.email) {
    const email = document.createElement("a");
    email.className = "btn btn--ink";
    email.href = `mailto:${CONFIG.email}`;
    email.innerHTML = `Email me <span aria-hidden="true">↗</span>`;
    cta.prepend(email);
    if (github) {
      github.classList.remove("btn--ink");
      github.classList.add("btn--paper");
    }
  }
  if (cta && CONFIG.linkedin) {
    const linkedin = document.createElement("a");
    linkedin.className = "btn btn--paper";
    linkedin.href = CONFIG.linkedin;
    linkedin.target = "_blank";
    linkedin.rel = "noopener";
    linkedin.innerHTML = `LinkedIn <span aria-hidden="true">↗</span>`;
    cta.append(linkedin);
  }

  const availability = $("#availabilityText");
  if (availability && CONFIG.availability) availability.textContent = CONFIG.availability;
}

function initReveal() {
  const els = $$("[data-reveal]");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  state.revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  els.forEach((el) => state.revealObserver.observe(el));
  if (!state.motion) els.forEach((el) => el.classList.add("is-in"));
}

function initScrollEffects() {
  const header = $("#siteHeader");
  const progress = $("#progressBar");
  const sections = ["work", "stack", "log", "contact"];
  const navLinks = $$(".nav-link");
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${p})`;
    }

    let active = "";
    const offset = (header ? header.offsetHeight : 68) + 150;
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= offset) active = id;
    });
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${active}`;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("load", update, { once: true });
  update();
}

function initClock() {
  const el = $("#osClock");
  if (!el) return;
  const tick = () => {
    try {
      const time = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Karachi",
      }).format(new Date());
      el.textContent = `KHI ${time}`;
    } catch {
      el.textContent = "KHI --:--";
    }
  };
  tick();
  window.setInterval(tick, 30000);
}

/* ==========================================================================
   Boot
   ========================================================================== */
function init() {
  // Restore preferences
  const storedPalette = Number.parseInt(store.get("uptime-palette") || "0", 10);
  applyAccent(Number.isFinite(storedPalette) ? storedPalette : 0, { save: false });

  const storedMotion = store.get("uptime-motion");
  const initialMotion = storedMotion === null ? !motionQuery.matches : storedMotion === "on";
  setMotion(initialMotion, { save: false });

  // Tooltips from native titles
  $$(".tool").forEach((tool) => {
    if (tool.title) tool.dataset.tip = tool.title;
  });

  // Hotspot map
  $$(".hotspot").forEach((el) => {
    const id = el.dataset.file;
    if (id) hotspotEls.set(id, el);
  });

  // Static content enhancers
  applyConfig();
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  initClock();
  initReveal();
  initScrollEffects();
  renderAllArt();

  // Motion preference changes (if the visitor has not saved a manual choice)
  const onMotionQueryChange = (event) => {
    if (store.get("uptime-motion") === null) setMotion(!event.matches, { save: false });
  };
  if (typeof motionQuery.addEventListener === "function") motionQuery.addEventListener("change", onMotionQueryChange);
  else if (typeof motionQuery.addListener === "function") motionQuery.addListener(onMotionQueryChange);

  // Motion toggle
  $("#motionToggle")?.addEventListener("click", () => setMotion(!state.motion));

  // Mobile menu
  $("#menuBtn")?.addEventListener("click", () => {
    if (state.menuOpen) closeMobileNav();
    else openMobileNav();
  });

  // Theater controls
  $("#openRigBtn")?.addEventListener("click", openTheater);
  $("#closeRigBtn")?.addEventListener("click", () => {
    closeTheater();
    // After closing, put focus back on the canvas window trigger.
  });

  // Delegated clicks
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const fileTrigger = target.closest("[data-file]");
    if (fileTrigger) {
      event.preventDefault();
      openModal(fileTrigger.dataset.file, fileTrigger);
      return;
    }

    const closeModalTrigger = target.closest("[data-close-modal]");
    if (closeModalTrigger) {
      closeModal();
      return;
    }

    const closeRigTrigger = target.closest("[data-close-rig]");
    if (closeRigTrigger) {
      closeTheater();
      return;
    }

    const tool = target.closest(".tool");
    if (tool) {
      handleTool(tool.dataset.tool, tool);
      return;
    }

    if (state.menuOpen && !target.closest("#mobileNav") && !target.closest("#menuBtn")) {
      closeMobileNav();
    }

    if (target.closest("#mobileNav a")) closeMobileNav();
  });

  // Keyboard
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (state.modalOpen) {
        event.preventDefault();
        closeModal();
      } else if (state.theater) {
        event.preventDefault();
        closeTheater();
      } else if (state.menuOpen) {
        closeMobileNav();
        $("#menuBtn")?.focus();
      }
      return;
    }
    if (event.key === "Tab") {
      if (state.modalOpen) {
        trapFocus(event, $("#fileModalWindow"));
      } else if (state.theater) {
        trapFocus(event, $("#paintWindow"));
      } else if (state.menuOpen) {
        trapFocus(event, $("#mobileNav"));
      }
    }
  });

  // If the menu is open and focus leaves it while tabbing, close it.
  document.addEventListener("focusin", (event) => {
    if (!state.menuOpen) return;
    const target = event.target;
    if (target instanceof Node && !$("#mobileNav")?.contains(target) && !$("#menuBtn")?.contains(target)) {
      closeMobileNav();
    }
  });

  // Scroll closes mobile menu if it is open
  window.addEventListener("scroll", () => {
    if (state.menuOpen) closeMobileNav();
  }, { passive: true });

  // Keep mobile menu attached to the sticky header on resize
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      renderAllArt();
      if (state.modalOpen && state.currentFile) {
        const modalArt = $("#modalArt");
        if (modalArt) renderArt(modalArt, state.currentFile);
      }
      if (state.menuOpen) {
        const header = $("#siteHeader");
        const nav = $("#mobileNav");
        if (header && nav) nav.style.top = `${Math.max(0, Math.round(header.getBoundingClientRect().bottom))}px`;
      }
      if (window.innerWidth > 980) closeMobileNav();
    }, 160);
  }, { passive: true });

  // First paint is HTML + pixel art; the 3D chunk loads when the browser is idle.
  scheduleRig();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
