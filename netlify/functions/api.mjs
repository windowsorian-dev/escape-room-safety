// שרת קטן לחדר הבריחה: שומר את המשחק המשותף ב-Netlify Blobs.
// התשובות נבדקות כאן בשרת, כך שהתלמידים לא רואים את התשובות הנכונות.
import { getStore } from "@netlify/blobs";
import { randomUUID, randomFillSync } from "node:crypto";

/* ===================== תוכן לפי כיתה ===================== */
// לכל חדר: שאלה אחת, 4 אפשרויות, a = מספר התשובה הנכונה (מתחיל מ-0), why = הסבר שמוצג אחרי תשובה נכונה.
const GRADES = {
  7: {
    name: "כיתה ז׳ · עישון",
    rooms: [
      { icon: "🫁", title: "הריאות", story: "על הדלת תמונה של ריאות. צריך להבין מה עישון עושה להן לאורך זמן.",
        q: "מה קורה לריאות של מי שמעשן לאורך זמן?",
        o: ["הן מתחזקות", "הן נפגעות ונעשות פחות יעילות", "אין שום השפעה", "הן מתנקות לגמרי תוך יום"], a: 1,
        why: "עישון פוגע בדרכי הנשימה ובריאות הריאות, והנזק מצטבר עם הזמן." },
      { icon: "🧪", title: "החומר הממכר", story: "בתוך הקופסה יש חומר קטן עם כוח גדול.",
        q: "איזה חומר בסיגריה גורם להתמכרות?",
        o: ["ויטמין C", "ניקוטין", "סוכר", "חלבון"], a: 1,
        why: "ניקוטין הוא חומר ממכר. לכן קשה להפסיק לעשן גם כשרוצים מאוד." },
      { icon: "💨", title: "הסיגריה האלקטרונית", story: "מישהו מציג מכשיר קטן שנראה לא מזיק.",
        q: "האם סיגריה אלקטרונית (וייפ) בטוחה לחלוטין?",
        o: ["כן, כי אין בה טבק", "לא, היא עלולה להכיל ניקוטין ולהוביל להתמכרות", "כן, כי היא לא מכילה כלום", "כן, אם משתמשים בה לעיתים רחוקות"], a: 1,
        why: "מוצרי וייפ עלולים להכיל ניקוטין וחומרים שאינם בטוחים לנשימה, ויכולים להוביל להתמכרות." },
      { icon: "🚭", title: "עשן של אחרים", story: "ליד הכניסה לבית הספר אדם מעשן.",
        q: "מה קורה למי שנמצא ליד מישהו שמעשן?",
        o: ["הוא מוגן כי הוא לא מעשן", "הוא נחשף לעשן וגם הוא נפגע", "אין השפעה", "הוא מתחסן נגד עישון"], a: 1,
        why: "עישון פסיבי מזיק גם לילדים ולמבוגרים שאינם מעשנים." },
      { icon: "🗣️", title: "לומר לא", story: "חבר מושיט לך סיגריה ואומר: 'רק לנסות'.",
        q: "מה התשובה הנכונה?",
        o: ["בסדר, רק פעם אחת", "לא תודה, אני לא מעשן", "אם כולם מעשנים, גם אני", "אגיד שאני אלרגי ואלך"], a: 1,
        why: "סירוב פשוט וברור הוא הדרך היעילה ביותר. אפשר להציע פעילות אחרת במקום." }
    ]
  },
  8: {
    name: "כיתה ח׳ · אלכוהול",
    rooms: [
      { icon: "🧠", title: "המוח שעדיין בבנייה", story: "על הדלת תמונה של מוח. צריך להבין למה מתבגרים רגישים במיוחד.",
        q: "מה נכון לגבי שתיית אלכוהול בגיל צעיר?",
        o: ["היא מחזקת את הזיכרון", "היא בטוחה כי היא מחממת את הגוף", "היא עלולה לפגוע בהתפתחות המוח שעדיין בגדילה", "היא לא משפיעה על המוח"], a: 2,
        why: "המוח בגיל ההתבגרות עובר בנייה מהירה, ואלכוהול עלול להפריע לה ולפגוע בזיכרון, בלמידה ובקבלת החלטות." },
      { icon: "⚖️", title: "החוק", story: "על השולחן תיק עם חוקים. צריך לדעת מה מותר.",
        q: "מה גיל המינימום לקנייה ולמכירה של אלכוהול בישראל?",
        o: ["16", "18", "21", "אין הגבלת גיל"], a: 1,
        why: "בישראל אסור למכור אלכוהול למי שטרם מלאו 18. זו הגנה על בריאות הנוער." },
      { icon: "🧮", title: "מחשבון הכוסות", story: "בקבוק בירה על השולחן. צריך לחשב כמה אלכוהול יש בו.",
        q: "בקבוק בירה של 500 מ״ל עם 5% אלכוהול. כמה יחידות שתייה סטנדרטיות יש בו בערך?",
        o: ["0.5", "1", "2", "5"], a: 2,
        why: "500 × 0.05 = 25 מ״ל אלכוהול טהור. בערך 20 גרם. יחידת שתייה סטנדרטית היא כ-10 גרם, ולכן יש כ-2 יחידות." },
      { icon: "🚑", title: "חבר שלא מגיב", story: "חבר שתה הרבה, הקיא ולא מגיב כמו שצריך.",
        q: "מה עושים?",
        o: ["נותנים לו לישון ומשאירים אותו לבד", "נותנים לו קפה ושולחים אותו להתהלך", "מתקשרים ל-101 (מד״א) ולא משאירים אותו לבד", "מנסים לגרום לו להקיא שוב"], a: 2,
        why: "שתייה מסוכנת עלולה לגרום להרעלה אלכוהולית. מתקשרים מיד ל-101 או ל-112, מניחים אותו על הצד ולא משאירים אותו לבד." },
      { icon: "🚗", title: "הדרך הביתה", story: "מישהו שתה ומציע לנהוג אתכם הביתה כי 'הוא מרגיש בסדר'.",
        q: "מה נכון?",
        o: ["מקבלים את ההצעה, הוא נראה בסדר", "מסרבים ומתקשרים להורים או מזמינים מונית", "נוסעים איתו ויושבים מאחור", "מחכים שיעבור לו"], a: 1,
        why: "גם אחרי שתייה קטנה התגובות נפגעות. אף פעם לא נוסעים עם מי ששתה." }
    ]
  },
  9: {
    name: "כיתה ט׳ · סמים",
    rooms: [
      { icon: "🧠", title: "המוח", story: "על הדלת תמונה של מוח. צריך להבין מה סמים עושים לו.",
        q: "מה נכון לגבי סמים והמוח?",
        o: ["הם משפרים ריכוז לטווח ארוך", "הם יכולים לשנות את פעולת המוח ולהוביל להתמכרות", "הם לא משפיעים על המוח", "הם מחזקים את הזיכרון"], a: 1,
        why: "סמים משנים את הדרך שבה המוח פועל, ולכן עלולים להוביל להתמכרות ולפגיעה בלמידה ובקבלת החלטות." },
      { icon: "⚖️", title: "החוק", story: "על השולחן תיק עם חוקים ועונשים.",
        q: "האם החזקה ושימוש בסמים אסורים בחוק בישראל?",
        o: ["לא, זה חוקי לגמרי", "כן, ברוב המקרים זה אסור ועלול להוביל להליך פלילי", "רק אחרי גיל 18", "רק בחו״ל"], a: 1,
        why: "החזקה ושימוש בסמים עלולים להוביל להליך פלילי. הכללים תלויים בנסיבות, ולכן הכי בטוח להימנע לגמרי." },
      { icon: "🚑", title: "מצב חירום", story: "חבר נראה מבולבל, לא מגיב ונושם בקושי אחרי שימוש בסם.",
        q: "מה עושים מיד?",
        o: ["מחכים שיעבור", "מתקשרים ל-101 מיד ומניחים אותו על הצד", "נותנים לו מים ומשאירים אותו לבד", "מביאים לו קפה"], a: 1,
        why: "זה מצב חירום שעלול להיות מסכן חיים. מתקשרים מיד ל-101 או ל-112, ומניחים את האדם על הצד. לא משאירים אותו לבד." },
      { icon: "🗣️", title: "לחץ חברתי", story: "מישהו אומר לך: 'רק פעם אחת, כדי להשתלב'.",
        q: "מה הדרך הטובה ביותר לסרב?",
        o: ["ללכת משם בלי לומר כלום", "לומר לא תודה ולהציע פעילות אחרת", "להגיד שההורים שלך מאשרים", "לשתוק ולהמתין"], a: 1,
        why: "סירוב פשוט וברור עובד הכי טוב. אפשר גם להתרחק מהמקום ולבקש עזרה ממבוגר מהימן." },
      { icon: "🤝", title: "חבר שצריך עזרה", story: "חבר שלך מתקשה עם שימוש בסמים.",
        q: "מה הצעד הנכון?",
        o: ["לשתוק כדי לא לפגוע בו", "לספר למבוגר מהימן או ליועצת בית הספר", "לנסות לעזור לבד בלי לספר לאף אחד", "לעודד אותו להמשיך כדי שיירגע"], a: 1,
        why: "לא צריך לפתור את זה לבד. מבוגר מהימן או יועצת בית הספר יכולים לעזור, ובמצב דחוף מתקשרים ל-101." }
    ]
  }
};

const JOIN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const KEY = "session";

/* ===================== עזרה ===================== */
const store = () => getStore("escape-room");

function rand(n, alphabet) {
  const b = new Uint32Array(n);
  randomFillSync(b);
  return Array.from(b, v => alphabet[v % alphabet.length]).join("");
}
function makeLockCode() {
  // 5 ספרות, בלי שלוש ספרות זהות ברצף
  let c;
  do { c = rand(5, "0123456789"); } while (/(\d)\1{2}/.test(c));
  return c;
}
function newSession(grade) {
  return {
    id: randomUUID(),
    grade: Number(grade),
    joinCode: rand(6, JOIN_ALPHABET),
    lockCode: makeLockCode(),
    status: "lobby",      // lobby -> playing -> ended
    createdAt: Date.now(),
    players: {},          // pid -> { name, joinedAt, solved:[5 bools], rank }
    finished: []          // pids לפי סדר סיום
  };
}
function json(statusCode, obj) {
  return new Response(JSON.stringify(obj), {
    status: statusCode,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
function isAdmin(headers) {
  const pin = (headers && (headers["x-admin-pin"] || headers["X-Admin-Pin"])) || "";
  return pin === (process.env.ADMIN_PIN || "1234");
}
function publicView(s, pid) {
  if (!s) return { status: "none" };
  const g = GRADES[s.grade];
  const players = Object.entries(s.players)
    .map(([id, p]) => ({ name: p.name, solved: p.solved.filter(Boolean).length, rank: p.rank, joinedAt: p.joinedAt }))
    .sort((a, b) => (a.rank && b.rank) ? a.rank - b.rank : (a.rank ? -1 : b.rank ? 1 : (b.solved - a.solved) || (a.joinedAt - b.joinedAt)));
  const p = pid && s.players[pid];
  return {
    sessionId: s.id,
    status: s.status,
    grade: s.grade,
    gradeName: g.name,
    joinCode: s.status === "lobby" ? s.joinCode : undefined,   // מוצג רק לפני תחילת המשחק, כדי שהלוח יציג אותו
    rooms: g.rooms.map(({ icon, title, story, q, o }) => ({ icon, title, story, q, o })),
    players,
    me: p ? {
      name: p.name,
      solved: p.solved,
      digits: p.solved.map((ok, i) => ok ? s.lockCode[i] : null),
      rank: p.rank
    } : null
  };
}
function adminView(s) {
  if (!s) return { status: "none" };
  const g = GRADES[s.grade];
  const players = Object.values(s.players).map(p => ({
    name: p.name, solved: p.solved, rank: p.rank, joinedAt: p.joinedAt
  })).sort((a, b) => (a.rank && b.rank) ? a.rank - b.rank : (a.rank ? -1 : b.rank ? 1 : a.joinedAt - b.joinedAt));
  return {
    sessionId: s.id, status: s.status, grade: s.grade, gradeName: g.name,
    joinCode: s.joinCode, lockCode: s.lockCode, players,
    rooms: g.rooms.map(r => ({ icon: r.icon, title: r.title }))
  };
}

/* ===================== נקודת כניסה ===================== */
// פונקציית Netlify בגרסה 2: Netlify Blobs מוגדר אוטומטית בה
export const config = { path: "/api" };

export default async (req) => {
  const event = {
    httpMethod: req.method,
    queryStringParameters: Object.fromEntries(new URL(req.url).searchParams),
    headers: Object.fromEntries(req.headers),
    body: await req.text()
  };
  return handle(event);
};

async function handle(event) {
  try {
    // קריאה חזקה: בלי זה Netlify Blobs עלול להחזיר מידע ישן מיד אחרי כתיבה
    const s = await store().get(KEY, { type: "json", consistency: "strong" });

    if (event.httpMethod === "GET") {
      const q = event.queryStringParameters || {};
      if (q.admin) {
        if (!isAdmin(event.headers)) return json(401, { error: "קוד מנהל שגוי" });
        return json(200, adminView(s));
      }
      return json(200, publicView(s, q.pid));
    }

    if (event.httpMethod !== "POST") return json(405, { error: "שיטה לא נתמכת" });

    let body;
    try { body = JSON.parse(event.body || "{}"); }
    catch { return json(400, { error: "בקשה לא תקינה" }); }

    /* ---- פעולות מנהל ---- */
    if (["create", "start", "end"].includes(body.action)) {
      if (!isAdmin(event.headers)) return json(401, { error: "קוד מנהל שגוי" });

      if (body.action === "create") {
        if (!GRADES[body.grade]) return json(400, { error: "בחרו כיתה: ז׳, ח׳ או ט׳" });
        await store().setJSON(KEY, newSession(body.grade));
        return json(200, { ok: true });
      }
      if (!s) return json(400, { error: "אין משחק פעיל. צרו משחק חדש." });

      if (body.action === "start") s.status = "playing";
      if (body.action === "end") s.status = "ended";
      await store().setJSON(KEY, s);
      return json(200, { ok: true });
    }

    /* ---- פעולות תלמיד ---- */
    if (body.action === "join") {
      const code = String(body.joinCode || "").trim().toUpperCase();
      if (!s || s.joinCode !== code) return json(400, { error: "קוד המשחק לא נכון" });
      if (s.status === "ended") return json(400, { error: "המשחק הסתיים" });
      const name = String(body.name || "").trim().slice(0, 20);
      if (!name) return json(400, { error: "צריך לכתוב שם" });

      let pid = body.pid && s.players[body.pid] ? body.pid : null;
      if (!pid) {
        pid = randomUUID();
        s.players[pid] = { name, joinedAt: Date.now(), solved: [false, false, false, false, false], rank: null };
      } else {
        s.players[pid].name = name;
      }
      await store().setJSON(KEY, s);
      return json(200, { pid });
    }

    if (body.action === "answer") {
      const p = s && s.players[body.pid];
      if (!p) return json(400, { error: "צריך להצטרף למשחק מחדש" });
      if (s.status !== "playing") return json(400, { error: s.status === "ended" ? "המשחק הסתיים" : "המשחק עדיין לא התחיל" });
      const room = Number(body.room);
      const r = GRADES[s.grade].rooms[room];
      if (!r) return json(400, { error: "חדר לא קיים" });
      if (Number(body.choice) === r.a) {
        p.solved[room] = true;
        await store().setJSON(KEY, s);
        return json(200, { correct: true, why: r.why, digit: s.lockCode[room] });
      }
      return json(200, { correct: false });
    }

    if (body.action === "unlock") {
      const p = s && s.players[body.pid];
      if (!p) return json(400, { error: "צריך להצטרף למשחק מחדש" });
      if (s.status !== "playing") return json(400, { error: "המשחק לא פעיל" });
      if (!p.solved.every(Boolean)) return json(400, { error: "קודם פותחים את כל החדרים" });
      if (p.rank) return json(200, { correct: true, rank: p.rank });
      if (String(body.guess) === s.lockCode) {
        s.finished.push(body.pid);
        p.rank = s.finished.length;
        await store().setJSON(KEY, s);
        return json(200, { correct: true, rank: p.rank });
      }
      return json(200, { correct: false });
    }

    return json(400, { error: "פעולה לא מוכרת" });
  } catch (err) {
    console.error(err);
    // מציגים את הסיבה האמיתית כדי שאפשר יהיה לאבחן בלי לחפש בלוגים
    return json(500, { error: "שגיאה בשרת: " + (err && err.message ? err.message : String(err)) });
  }
};
