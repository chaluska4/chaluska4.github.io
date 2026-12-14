const fs = require('fs');
const path = require('path');

const required = [
  'index.html',
  'styles.css',
  'home.css',
  'case.css',
  'script.js',
  'CNAME',
  'favicon.svg',
  'favicon.ico',
  'favicon-32.png',
  'apple-touch-icon.png',
  'CH.svg',
  'README.md',
  'sitemap.xml',
  'robots.txt',
  'assets/Colin_Haluska_Resume.pdf',
  'assets/og-home.jpg',
  'assets/og-services.jpg',
  'assets/og-close.jpg',
  'assets/og-vaccine.jpg',
  'services/index.html',
  'projects/close-acceleration/index.html',
  'projects/vaccine-dashboard/index.html',
];

function fail(message) {
  console.error(message);
  return false;
}

function checkHtml(file, html) {
  const errors = [];
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const seen = new Set();
  ids.forEach((id) => {
    if (seen.has(id)) errors.push(`${file} duplicate id ${id}`);
    seen.add(id);
  });
  if (!html.includes('rel="canonical"')) errors.push(`${file} missing canonical`);
  if (!html.includes('property="og:image"')) errors.push(`${file} missing og:image`);
  for (const attr of ['og:title', 'og:description', 'og:url']) {
    if (!html.includes(`property="${attr}"`)) errors.push(`${file} missing ${attr}`);
  }
  const localHrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  localHrefs.forEach((href) => {
    if (/^(https?:|mailto:|tel:|#)/.test(href)) return;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) return;
    const target = clean.startsWith('/')
      ? path.normalize(path.join(process.cwd(), clean.slice(1)))
      : path.normalize(path.join(path.dirname(file), clean));
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) {
      errors.push(`${file} missing target ${href}`);
    }
  });
  const localSrc = [...html.matchAll(/src="([^"]+)"/g)].map((match) => match[1]);
  localSrc.forEach((src) => {
    if (/^(https?:|data:)/.test(src)) return;
    const target = src.startsWith('/')
      ? path.normalize(path.join(process.cwd(), src.slice(1)))
      : path.normalize(path.join(path.dirname(file), src));
    if (!fs.existsSync(target)) errors.push(`${file} missing image ${src}`);
  });
  return errors;
}

function checkHome(html) {
  const errors = [];
  if (html.includes('temple-data-bg.png')) errors.push('homepage still references temple-data-bg.png');
  if (html.includes('data-project-filter="web"')) errors.push('homepage still has the Web filter');
  if ((html.match(/class="work-card/g) || []).length !== 4) errors.push('homepage should have 4 project cards');
  if (html.includes('https://chaluska4.github.io')) errors.push('project grid still links to the site itself');
  ['name-error', 'email-error', 'subject-error', 'message-error'].forEach((id) => {
    if (!html.includes(`aria-describedby="${id}"`) || !html.includes(`id="${id}"`)) {
      errors.push(`contact field binding missing for ${id}`);
    }
  });
  if (/href="mailto:[^"]*body=/.test(html)) errors.push('default HTML puts a message in a mailto URL');
  ['id="home"', 'id="about"', 'id="projects"', 'id="skills"', 'id="services"', 'id="contact"', 'projects/close-acceleration/', 'projects/vaccine-dashboard/'].forEach((anchor) => {
    if (!html.includes(anchor)) errors.push(`homepage missing ${anchor}`);
  });
  if (!html.includes('https://power-bi-project-chi.vercel.app/')) errors.push('vaccine card missing dashboard URL');
  if (!html.includes('https://close-acceleration-pack.vercel.app/')) errors.push('close card missing demo URL');
  return errors;
}

function run(files) {
  const errors = [];
  required.forEach((file) => {
    if (!fs.existsSync(file)) errors.push(`Missing required file: ${file}`);
  });
  const cname = fs.existsSync('CNAME') ? fs.readFileSync('CNAME', 'utf8').trim() : '';
  if (cname !== 'colinhaluska.com') errors.push(`Unexpected CNAME: ${cname}`);
  Object.entries(files).forEach(([file, html]) => {
    errors.push(...checkHtml(file, html));
    if (file === 'index.html') errors.push(...checkHome(html));
  });
  return errors;
}

function selfTest() {
  const brokenAnchor = run({
    'index.html': '<a href="missing-page.html"></a><link rel="canonical" href="https://colinhaluska.com/"><meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:url" content="u"><meta property="og:image" content="i">',
  });
  const brokenImage = run({
    'index.html': '<img src="nope.png"><link rel="canonical" href="https://colinhaluska.com/"><meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:url" content="u"><meta property="og:image" content="i">',
  });
  const brokenField = run({
    'index.html': '<input aria-describedby="contact-email-error"><link rel="canonical" href="https://colinhaluska.com/"><meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:url" content="u"><meta property="og:image" content="i">',
  });
  const ok = brokenAnchor.some((error) => error.includes('missing target'))
    && brokenImage.some((error) => error.includes('missing image'))
    && brokenField.some((error) => error.includes('contact field binding'));
  if (!ok) {
    console.error('Self-test did not catch broken anchor, image, or field binding');
    console.error({ brokenAnchor, brokenImage, brokenField });
    process.exit(1);
  }
  console.log('Checker self-test passed');
}

if (process.argv.includes('--self-test')) {
  selfTest();
} else {
  const files = {};
  ['index.html', 'services/index.html', 'projects/close-acceleration/index.html', 'projects/vaccine-dashboard/index.html'].forEach((file) => {
    if (fs.existsSync(file)) files[file] = fs.readFileSync(file, 'utf8');
  });
  const errors = run(files);
  if (errors.length) {
    errors.forEach((error) => console.error(error));
    process.exit(1);
  }
  console.log('Site file checks passed');
}
