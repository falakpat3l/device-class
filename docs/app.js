// Each step is a question. An answer either jumps to another step ("go")
// or gives a result ("cls" = A, B, C or D, with "why" = the reason shown to the user).
// An answer with "min" also sets the lowest class the device can still get, with its reason ("minWhy"):
// when two rules fit, the rules say the stricter one counts.
// The questions follow the First Schedule of the Medical Devices Rules, 2017: Part I for devices, Part II for lab tests.
var steps = {
  kind: {q: "What kind of device is it?",
    hint: "Lab tests check samples such as blood, urine or a swab, outside the body. Home pregnancy and blood sugar tests count too.",
    a: [["Used on, in or near a person, or to look after other devices", {go: "medicine"}],
        ["A lab test, test kit or analyser for samples", {go: "ivdUse"}],
        ["Software that drives another device or affects how it is used", {go: "sameSoft"}]]},
  sameSoft: {q: "Which class is the device it drives or affects?",
    hint: "Not sure? Go through this finder for that device first.",
    a: same("Software takes the class of the device it drives or affects")},

  // ---------- Part I: devices ----------
  medicine: {q: "Does the device contain a medicine that helps it work?",
    hint: "For example a drug-coated stent, an antibiotic bone cement, or a blood bag with an anticoagulant.",
    a: [["Yes", {cls: "D", why: "Contains a medicine that supports the device"}],
        ["Yes, but a medicine that needs no drug licence in India", {cls: "B", why: "Contains a medicine that is exempt from drug licensing"}],
        ["No", {go: "tissue"}]]},
  tissue: {q: "Is it made from human, animal or microbial cells or tissue (or something derived from them)?",
    hint: "For example a pig heart valve or a collagen implant.",
    a: [["Yes, non-living animal tissue that only touches intact skin", {cls: "A", why: "Made from animal tissue, but only touches intact skin"}],
        ["Yes", {cls: "D", why: "Made from human, animal or microbial cells or tissue"}], ["No", {go: "contra"}]]},
  contra: {q: "Is it for contraception or to prevent sexually transmitted infections?",
    hint: "",
    a: [["Yes, implanted or used long term inside the body", {cls: "D", why: "Contraception, implanted or long-term invasive"}],
        ["Yes, other", {cls: "C", why: "Contraception or prevention of sexually transmitted infections"}], ["No", {go: "steril"}]]},
  steril: {q: "Is it made to clean, disinfect or sterilise other devices or contact lenses?",
    hint: "",
    a: [["Contact lens cleaning, rinsing or disinfecting", {cls: "C", why: "Cleans, rinses or disinfects contact lenses"}],
        ["Sterilising or final disinfection of devices", {cls: "C", why: "Sterilises devices, or disinfects them as the last step"}],
        ["Disinfecting before sterilisation or final disinfection", {cls: "B", why: "Disinfects devices before the last step"}],
        ["No", {go: "active"}]]},
  active: {q: "Does it need electricity or another power source to work?",
    hint: "Batteries, mains power or compressed gas count. Power from the body or from gravity does not.",
    a: [["Yes", {go: "activeBody"}], ["No", {go: "invasive"}]]},

  // Powered devices: first where it goes, then what it does. The stricter of the two counts.
  activeBody: {q: "Does any part of it go into the body?",
    hint: "For example a pacemaker, an endoscope or a surgical drill.",
    a: [["No, it stays outside", {go: "activeKind"}],
        ["Yes, it is implanted, or stays in for more than 30 days after surgery", {cls: "D", why: "Powered device that is implanted or stays in long term"}],
        ["Yes, through surgery or a cut, for up to 30 days", {go: "activeHeart"}],
        ["Yes, through a natural opening (mouth, nose, ear, etc.)", {go: "activeOrifice"}]]},
  activeHeart: {q: "Does it touch the heart, the central blood vessels, or the brain or spinal cord?",
    hint: "",
    a: [["Yes", {cls: "D", why: "Touches the heart, central circulation or central nervous system"}],
        ["No", {go: "activeKind", min: "B", minWhy: "Goes in through surgery or a cut"}]]},
  activeOrifice: {q: "How long does it stay in, and how deep?",
    hint: "",
    a: [["Under 60 minutes", {go: "activeKind"}],
        ["Up to 30 days, only in the mouth (up to the throat), ear canal or nose", {go: "activeKind"}],
        ["Up to 30 days, anywhere else", {go: "activeKind", min: "B", minWhy: "Goes in through a body opening for up to 30 days"}],
        ["More than 30 days, only in the mouth (up to the throat), ear canal or nose", {go: "activeKind", min: "B", minWhy: "Long-term use in the mouth, ear canal or nose"}],
        ["More than 30 days, anywhere else", {go: "activeKind", min: "C", minWhy: "Goes in through a body opening for more than 30 days"}]]},
  activeKind: {q: "What does the powered device mainly do?",
    hint: "",
    a: [["Gives or exchanges energy for treatment", {go: "therapy"}],
        ["Diagnoses or monitors the body", {go: "diag"}],
        ["Gives medicines or removes body fluids", {go: "drug"}],
        ["Controls or monitors a Class C treatment or X-ray device", {cls: "C", why: "Controls, monitors or directly affects a Class C powered device"}],
        ["Something else", {cls: "A", why: "Powered device that does not treat, diagnose or deliver medicines"}]]},
  therapy: {q: "Could the energy be dangerous if something goes wrong?",
    hint: "Think of the energy type, how much is given, and the part of the body treated. For example a surgical laser versus a muscle stimulator for comfort.",
    a: [["Yes, potentially hazardous", {cls: "C", why: "Gives energy for treatment in a potentially hazardous way"}],
        ["No", {cls: "B", why: "Gives or exchanges energy for treatment"}]]},
  diag: {q: "Which is closest?",
    hint: "",
    a: [["Monitors vital signs where a change could mean immediate danger, or diagnoses someone who is in immediate danger", {cls: "C", why: "Monitors or diagnoses where the patient could be in immediate danger"}],
        ["Uses X-rays or other ionising radiation", {cls: "C", why: "Uses ionising radiation for diagnosis"}],
        ["Only lights up the body with visible or near-infrared light", {cls: "A", why: "Only lights up the body with visible or near-infrared light"}],
        ["Other diagnosis, imaging or monitoring", {cls: "B", why: "Powered device for diagnosis or monitoring"}]]},
  drug: {q: "Could giving or removing them be dangerous?",
    hint: "Think of the substance, the part of the body and how it is delivered. For example an insulin pump.",
    a: [["Yes, potentially hazardous", {cls: "C", why: "Gives medicines or removes body fluids in a potentially hazardous way"}],
        ["No", {cls: "B", why: "Gives medicines or removes body fluids"}]]},

  // Devices without power
  invasive: {q: "Does it go into the body?",
    hint: "The surface of the eye counts as going in through a natural opening. So does a permanent stoma.",
    a: [["Through surgery or a cut in the skin", {go: "surgTime"}],
        ["Through a natural opening (mouth, nose, ear, etc.)", {go: "orificeConn"}],
        ["No, it stays outside", {go: "nonInv"}]]},
  orificeConn: {q: "Is it made to connect to a powered device of Class B, C or D?",
    hint: "For example a breathing tube that connects to a ventilator.",
    a: [["Yes", {cls: "B", why: "Goes in through a body opening and connects to a powered device of Class B or higher"}], ["No", {go: "orificeTime"}]]},
  orificeTime: {q: "How long does it stay in?",
    hint: "",
    a: [["Under 60 minutes", {go: "orificeBrief"}],
        ["Up to 30 days", {go: "orificeShort"}], ["More than 30 days", {go: "orificeLong"}]]},
  orificeBrief: {q: "Does it touch the surface of the eye, or could it be absorbed through the lining of the opening?",
    hint: "",
    a: [["Yes", {cls: "B", why: "Brief use on the eye, or can be absorbed through the lining of a body opening"}],
        ["No", {cls: "A", why: "Goes in through a body opening for under 60 minutes"}]]},
  orificeShort: {q: "Does it only reach the mouth (up to the throat), the ear canal or the nose, without being absorbed?",
    hint: "",
    a: [["Yes", {cls: "A", why: "Short-term use, only in the mouth, ear canal or nose, not absorbed"}],
        ["No", {cls: "B", why: "Goes in through a body opening for up to 30 days"}]]},
  orificeLong: {q: "Does it only reach the mouth (up to the throat), the ear canal or the nose, without being absorbed?",
    hint: "",
    a: [["Yes", {cls: "B", why: "Long-term use, only in the mouth, ear canal or nose, not absorbed"}],
        ["No", {cls: "C", why: "Goes in through a body opening for more than 30 days"}]]},
  surgTime: {q: "How long does it stay in?",
    hint: "",
    a: [["Under 60 minutes", {go: "surgTransient"}], ["Up to 30 days", {go: "surgShort"}],
        ["More than 30 days, or implanted", {go: "surgLong"}]]},
  surgTransient: {q: "Which is closest?",
    hint: "",
    a: [["Touches the heart, central blood vessels or the brain and spinal cord", {cls: "D", why: "Briefly touches the heart, central circulation or central nervous system"}],
        ["Gives ionising radiation, has a biological effect, is absorbed, or gives medicines in a hazardous way", {cls: "C", why: "Brief surgical use with radiation, a biological effect, absorption or hazardous medicine delivery"}],
        ["Made to connect to a powered device", {go: "sameActive"}],
        ["Reusable surgical instrument (scalpel handle, forceps)", {cls: "A", why: "Reusable surgical instrument"}],
        ["None of these", {cls: "B", why: "Brief surgical use"}]]},
  sameActive: {q: "Which class is the powered device it connects to?",
    hint: "Not sure? Go through this finder for that device first.",
    a: same("Takes the class of the powered device it connects to")},
  surgShort: {q: "Which is closest?",
    hint: "",
    a: [["Touches the heart, central blood vessels or the brain and spinal cord", {cls: "D", why: "Short-term contact with the heart, central circulation or central nervous system"}],
        ["Is absorbed by the body, wholly or mainly, or has a biological effect", {cls: "D", why: "Placed by surgery and absorbed by the body, or has a biological effect"}],
        ["Gives medicines, gives ionising radiation, or changes chemically in the body (not in a tooth)", {cls: "C", why: "Short-term surgical use with medicine delivery, radiation or a chemical change"}],
        ["None of these", {cls: "B", why: "Short-term surgical use"}]]},
  surgLong: {q: "Which is closest?",
    hint: "",
    a: [["Touches the heart, central blood vessels or the brain and spinal cord", {cls: "D", why: "Long-term contact with the heart, central circulation or central nervous system"}],
        ["Keeps someone alive, is absorbed, gives medicines, or changes chemically in the body (not in a tooth)", {cls: "D", why: "Life-sustaining, absorbed, delivering medicine or chemically changing"}],
        ["Breast implant", {cls: "D", why: "Breast implant"}],
        ["Placed in the teeth", {cls: "B", why: "Long-term device placed in the teeth"}],
        ["None of these", {cls: "C", why: "Implanted or long-term surgical use"}]]},
  nonInv: {q: "Which is closest?",
    hint: "",
    a: [["Touches injured skin or a wound", {go: "wound"}],
        ["Stores or carries blood, fluids, gases or tissue meant to go into the body", {go: "channel"}],
        ["Changes blood or fluids before they go into the body", {go: "modify"}],
        ["None of these (only touches intact skin, or not the patient at all)", {cls: "A", why: "Does not touch the person, or only touches intact skin"}]]},
  wound: {q: "What kind of wound is it for?",
    hint: "The dermis is the thicker layer under the surface of the skin.",
    a: [["Shallow wounds: only covers them, presses on them or absorbs fluid", {cls: "A", why: "Barrier, compression or absorbent for wounds that do not go through the dermis"}],
        ["Wounds through the dermis, or it manages the wound environment (moisture, healing)", {cls: "B", why: "For wounds through the dermis, or manages the wound environment"}],
        ["Deep wounds that cannot heal by closing the edges together", {cls: "C", why: "For wounds through the dermis that cannot heal by primary intention"}]]},
  channel: {q: "Which is closest?",
    hint: "",
    a: [["A blood bag (with no medicine added)", {cls: "C", why: "Blood bag"}],
        ["Carries blood, stores organs, tissue or body fluids, or connects to a powered device of Class B, C or D", {cls: "B", why: "Carries blood, stores body fluids or tissue, or connects to a powered device of Class B or higher"}],
        ["Only carries or stores other liquids or gases, such as a simple drip line", {cls: "A", why: "Only carries or stores liquids or gases for use in the body"}]]},
  modify: {q: "How does it change them?",
    hint: "",
    a: [["Only filters, spins, or exchanges gas or heat", {cls: "B", why: "Filters, centrifuges or exchanges gas or heat"}],
        ["Changes their chemical or biological make-up", {cls: "C", why: "Changes the biological or chemical make-up of blood or body fluids"}]]},

  // ---------- Part II: lab tests (in vitro diagnostics) ----------
  ivdUse: {q: "What is the test for?",
    hint: "If two answers fit, pick the first one.",
    a: [["Checking blood, organs or tissue for infections before transfusion or transplant", {cls: "D", why: "Checks whether blood, organs or tissue are safe for transfusion or transplant"}],
        ["A life-threatening infection that spreads easily", {cls: "D", why: "Detects a life-threatening infection with a high risk of spreading"}],
        ["Blood groups or tissue types, for transfusion or transplant", {go: "ivdBlood"}],
        ["Another serious infection, cancer, genetic testing, tests in pregnancy, or any result where a mistake could cause serious harm", {cls: "C", why: "A wrong result could cause serious harm"}],
        ["Something else", {go: "ivdWhere"}]]},
  ivdBlood: {q: "Which blood group system?",
    hint: "For HLA tissue typing, check CDSCO's published list.",
    a: [["ABO, Rhesus, Kell, Kidd or Duffy", {cls: "D", why: "Finds a main blood group (ABO, Rhesus, Kell, Kidd or Duffy)"}],
        ["Another one", {cls: "C", why: "Blood grouping or tissue typing for a safe match"}]]},
  ivdWhere: {q: "Who does the test?",
    hint: "",
    a: [["People test themselves, and act on the result", {cls: "C", why: "Self-testing"}],
        ["People test themselves, and the result is not critical or a lab confirms it", {cls: "B", why: "Self-testing where the result is not critical or is confirmed by a lab"}],
        ["Staff beside the patient, for blood gases, blood sugar or blood clotting", {cls: "C", why: "Bedside test for blood gases, blood sugar or clotting"}],
        ["A laboratory, or anything else", {go: "ivdPart"}]]},
  ivdPart: {q: "What exactly is it?",
    hint: "",
    a: [["A lab instrument, a sample container, or a general lab reagent for tests", {cls: "A", why: "Instrument, sample container or general reagent for lab tests"}],
        ["A test kit or reagent for one specific thing", {cls: "B", why: "Lab test that no stricter rule covers"}],
        ["A control material with no assigned value", {cls: "B", why: "Control material with no assigned value"}]]}
};
// Used where the rules say "same class as the other device".
function same(why) {
  return ["A", "B", "C", "D"].map(function (c) { return ["Class " + c, {cls: c, why: why}]; });
}

// For each class: the risk in words, one line for the class guide, then who licenses it if made in India or imported.
var CENTRAL = "Central Licensing Authority (CDSCO). Apply in Form MD-7; the licence is Form MD-9.";
var STATE = "State Licensing Authority. Apply in Form MD-3; the licence is Form MD-5.";
var IMPORT = "CDSCO. Apply in Form MD-14; the licence is Form MD-15.";
var meaning = {
  A: ["Low risk", "Made in India: State licence, or only registration if it is not sterile and does not measure.",
    "Not sterile and does not measure: no licence, but register it on CDSCO's online portal and self-certify. Otherwise: " + STATE,
    "Not sterile and does not measure: register it on CDSCO's online portal. Otherwise: " + IMPORT],
  B: ["Low to moderate risk", "Made in India: licensed by the State Licensing Authority.", STATE, IMPORT],
  C: ["Moderate to high risk", "Made in India: licensed by the Central Licensing Authority (CDSCO).", CENTRAL, IMPORT],
  D: ["High risk", "Made in India: licensed by the Central Licensing Authority (CDSCO).", CENTRAL, IMPORT]
};

// Ready-made examples on the first screen: a name and the answers that lead to the result.
var examples = [
  ["Blood pressure monitor", [0, 2, 2, 2, 3, 0, 0, 1, 3]],
  ["Pacemaker", [0, 2, 2, 2, 3, 0, 1]],
  ["Drug-coated stent", [0, 0]],
  ["Insulin pump", [0, 2, 2, 2, 3, 0, 0, 2, 0]],
  ["Simple bandage", [0, 2, 2, 2, 3, 1, 2, 0, 0]],
  ["Home pregnancy test", [1, 4, 1]]
];

var START = "kind";
var VERSION = 2;      // raise it when the questions change, so old links and saved answers are not misread
var card = document.getElementById("card"), step = document.getElementById("step");
var back = document.getElementById("back"), restart = document.getElementById("restart");
var classes = document.getElementById("classes");
// Printing from inside the Android app (a WebView) does nothing, so the print button is only on the website.
var canPrint = typeof window.print === "function" && location.host !== "appassets.androidplatform.net";
var picks = [];     // the answer number picked at each question, in order (also kept in browser history)
var depth = 0;      // how many screens back the first question is in browser history
var shownAt = 0;    // when the current screen appeared, to ignore an accidental double tap

// Today's date for the printed summary, for example "21 October 2026".
function today() {
  try { return new Date().toLocaleDateString("en-IN", {day: "numeric", month: "long", year: "numeric"}); }
  catch (e) { return new Date().toDateString(); }
}

function esc(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
// Saved answers come back from browser history: keep them only if they are a plain list of answer numbers.
function cleanPicks(p) {
  return Array.isArray(p) && p.every(function (n) { return n === (n | 0) && n >= 0; }) ? p.slice() : [];
}

// Follow the picked answers from the first question.
// Gives the questions and answers so far, plus either the next question id or the result.
// Gives null if the picks do not fit the questions (for example an old saved state).
function walk(p) {
  var id = START, path = [], min = null;
  for (var k = 0; k < p.length; k++) {
    var s = steps[id], a = s && s.a[p[k]];
    if (!a) return null;
    path.push([s.q, a[0]]);
    if (a[1].min && (!min || a[1].min > min.cls)) min = {cls: a[1].min, why: a[1].minWhy};
    if (a[1].go) id = a[1].go;
    // Letters compare in order (A, B, C, D), so the stricter class wins.
    else return k === p.length - 1 ? {path: path, result: min && min.cls > a[1].cls ? min : a[1]} : null;
  }
  return {path: path, id: id};
}

// Remember the answers in browser history, so Back, Forward and reload work.
function save(replace) {
  history[replace ? "replaceState" : "pushState"]({v: VERSION, picks: picks, depth: depth}, "");
}
// The answers in a shared link, for example #2=0.2.2 (the part after # never leaves the device).
function linkPicks() {
  var m = /^#(\d+)=([\d.]+)$/.exec(location.hash);
  return m && +m[1] === VERSION ? cleanPicks(m[2].split(".").map(Number)) : [];
}
function resultLink() {
  return "https://falakpatel.com/device-class/#" + VERSION + "=" + picks.join(".");
}

// Draw the current screen. "dir" is 1 going forward, -1 going back, 0 on first load.
function render(dir, focus) {
  var w = walk(picks);
  if (!w) { picks = []; depth = 0; save(true); w = walk(picks); }
  back.hidden = restart.hidden = !picks.length;
  classes.hidden = picks.length > 0;
  var view = document.createElement("div");
  view.className = "view" + (dir < 0 ? " rev" : "");
  if (!dir) view.style.animation = "none";
  card.innerHTML = "";
  card.appendChild(view);
  shownAt = Date.now();
  if (w.result) showResult(view, w, focus); else showQuestion(view, w, focus);
}

function showQuestion(view, w, focus) {
  var s = steps[w.id];
  // The path length depends on the answers, so show the question number, not a progress bar.
  step.textContent = "Question " + (w.path.length + 1);
  var html = '<h2 class="q" id="qtext">' + esc(s.q) + "</h2>" + (s.hint ? '<p class="hint" id="qhint">' + esc(s.hint) + "</p>" : "") +
    '<div class="opts" role="group" aria-labelledby="step qtext"' + (s.hint ? ' aria-describedby="qhint"' : "") + ">";
  s.a.forEach(function (a, i) { html += '<button class="opt" type="button" data-i="' + i + '">' + esc(a[0]) + "</button>"; });
  html += "</div>";
  if (!w.path.length) html += '<p class="try" id="tryhead">Or see an example</p><div class="egs" role="group" aria-labelledby="tryhead">' +
    examples.map(function (e, i) { return '<button class="eg" type="button" data-e="' + i + '">' + esc(e[0]) + "</button>"; }).join("") + "</div>";
  view.innerHTML = html;
  view.querySelectorAll(".eg").forEach(function (b) {
    b.addEventListener("click", function () { picks = examples[+b.dataset.e][1].slice(); depth += 1; save(); render(1, true); });
  });
  view.querySelectorAll(".opt").forEach(function (b) {
    b.addEventListener("click", function () { choose(+b.dataset.i); });
  });
  // Move focus only after the user acted, so the first question does not look pre-selected on load.
  // Screen readers then read the question number, the question and the first answer.
  if (focus) view.querySelector(".opt").focus();
}

function showResult(view, w, focus) {
  var r = w.result, m = meaning[r.cls];
  step.textContent = "Result";
  view.className += " result cls-" + r.cls;
  view.innerHTML = '<p class="pdate">Date: ' + esc(today()) + "</p>" +
    '<p class="label" aria-hidden="true">Likely class</p>' +
    '<div class="ring" aria-hidden="true">' + esc(r.cls) + "</div>" +
    '<div class="scale" aria-hidden="true">' + ["A", "B", "C", "D"].map(function (c) {
      return "<span" + (c === r.cls ? ' class="on"' : "") + ">" + c + "</span>"; }).join("") + "</div>" +
    '<h2 class="risk" id="rhead" tabindex="-1"><span class="vh">Likely class ' + esc(r.cls) + ": </span>" + esc(m[0]) + "</h2>" +
    '<p class="why">' + esc(r.why) + ".</p>" +
    '<p class="lic">If more than one rule fits your device, the highest class applies.</p>' +
    '<div class="acts"><button class="copy" type="button">Copy result</button>' +
    '<button class="copy link" type="button">Copy link</button>' +
    (canPrint ? '<button class="copy print" type="button">Print or save as PDF</button>' : "") + "</div>" +
    '<p class="msg" role="status"></p>' +
    '<h3 class="path-h">Who licenses it</h3><dl class="who"><dt>Made in India</dt><dd>' + esc(m[2]) + "</dd><dt>Imported</dt><dd>" + esc(m[3]) + "</dd></dl>" +
    '<h3 class="path-h">Your answers</h3><ol class="path" role="list">' + w.path.map(function (qa) {
      return '<li><span class="pq">' + esc(qa[0]) + '</span><span class="pa">' + esc(qa[1]) + "</span></li>"; }).join("") + "</ol>";
  view.querySelector(".copy").addEventListener("click", function () { copyText(view, resultText(w), this); });
  view.querySelector(".link").addEventListener("click", function () { copyText(view, resultLink(), this); });
  if (canPrint) view.querySelector(".print").addEventListener("click", function () { window.print(); });
  // Without this, focus is left on the removed answer button and drops to the page body.
  if (focus) view.querySelector("#rhead").focus();
}

function resultText(w) {
  var r = w.result, m = meaning[r.cls];
  return "Device Class Finder result\n" +
    "Likely class: " + r.cls + " (" + m[0] + ")\n" +
    "Reason: " + r.why + ".\n" +
    "If more than one rule fits your device, the highest class applies.\n\n" +
    "Made in India: " + m[2] + "\nImported: " + m[3] + "\n\n" +
    "Answers:\n" + w.path.map(function (qa, i) { return (i + 1) + ". " + qa[0] + " " + qa[1]; }).join("\n") + "\n\n" +
    "Guidance only, not regulatory advice. Based on the First Schedule of India's Medical Devices Rules, 2017.\n" + resultLink();
}

// Copy with the Clipboard API, then the older copy command, and if both fail show the text to copy by hand.
function copyText(view, text, button) {
  var msg = view.querySelector(".msg");
  // Clear first, so a second copy is announced again by screen readers.
  function say(t) { msg.textContent = ""; setTimeout(function () { msg.textContent = t; }, 50); }
  function done() { say("Copied. You can paste it anywhere."); }
  function oldWay() {
    var ok = false, ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "0"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    button.focus();
    if (ok) return done();
    var box = view.querySelector(".manual");
    if (!box) {
      box = document.createElement("textarea");
      box.className = "manual"; box.readOnly = true; box.setAttribute("aria-label", "Text to copy");
      msg.parentNode.insertBefore(box, msg.nextSibling);
    }
    box.value = text;
    say("Copying is blocked here. The text is selected below, copy it by hand.");
    box.focus(); box.select(); box.scrollTop = 0;
  }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, oldWay);
  else oldWay();
}

function choose(i) {
  // A quick double tap would otherwise also answer the next question, which appears in the same spot.
  if (Date.now() - shownAt < 250) return;
  picks = picks.concat(i);
  // One history entry per answer, so the phone's Back gesture (and the browser's) goes to the previous question.
  depth += 1;
  save();
  render(1, true);
}

// Back, Forward and Start again all move through history; the state says which answers were picked.
window.addEventListener("popstate", function (e) {
  var p = e.state && e.state.v === VERSION ? cleanPicks(e.state.picks) : linkPicks();
  var dir = p.length < picks.length ? -1 : 1;
  picks = p;
  depth = (e.state && e.state.depth) | 0;
  render(dir, true);
});
// Holding Enter down would keep answering question after question.
card.addEventListener("keydown", function (e) {
  if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
});
// Opened from a shared link, there is nothing earlier in history to go back to, so step back through the answers.
back.addEventListener("click", function () {
  if (!picks.length) return;
  if (depth) return history.back();
  picks = picks.slice(0, -1); save(true); render(-1, true);
});
restart.addEventListener("click", function () {
  if (!picks.length) return;
  picks = []; depth += 1; save(); render(-1, true);
});

// The date on a printed result is the day it is printed.
window.addEventListener("beforeprint", function () {
  var d = card.querySelector(".pdate");
  if (d) d.textContent = "Date: " + today();
});

// "What the classes mean" uses the same wording as the result screen.
document.getElementById("classList").innerHTML = ["A", "B", "C", "D"].map(function (c) {
  return '<li class="cls-' + c + '"><span class="badge" aria-hidden="true">' + c + "</span><span><b>" +
    '<span class="vh">Class ' + c + ": </span>" + esc(meaning[c][0]) + '</b><span class="lic-s">' + esc(meaning[c][1]) + "</span></span></li>";
}).join("");

// Offline use on the website. Not in the Android app, which already has every file inside the APK.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") &&
    location.host !== "appassets.androidplatform.net") {
  try { navigator.serviceWorker.register("sw.js").catch(function () {}); } catch (e) {}
}

// After a reload the browser keeps the history state, so pick up where the user was.
// Otherwise open the result in a shared link, if there is one.
if (history.state && history.state.v === VERSION) { picks = cleanPicks(history.state.picks); depth = history.state.depth | 0; }
else picks = linkPicks();
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
save(true);
render(0, false);
