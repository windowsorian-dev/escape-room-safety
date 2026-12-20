// שרת קטן לחדר הבריחה: שומר את המשחק המשותף ב-Netlify Blobs.
// התשובות נבדקות כאן בשרת, כך שהתלמידים לא רואים את התשובות הנכונות.
import { getStore } from "@netlify/blobs";
import { randomUUID, randomFillSync } from "node:crypto";

/* ===================== תוכן לפי כיתה ===================== */
// לכל חדר שתי שאלות. צריך לענות נכון על שתיהן כדי לקבל את הספרה של החדר.
// a = מספר התשובה הנכונה (מתחיל מ-0). why = הסבר שמוצג אחרי תשובה נכונה.
const GRADES = {
  7: {
    name: "כיתה ז׳ · עישון",
    rooms: [
      { icon: "🫁", title: "הריאות", story: "על הדלת תמונה של ריאות. צריך להבין מה עישון עושה להן לאורך זמן.",
        qs: [
          { q: "מה קורה לריאות של מי שמעשן לאורך זמן?",
            o: ["הן מתחזקות ומתרחבות עם הזמן", "הן נפגעות ונעשות פחות יעילות", "אין שום השפעה על הריאות", "הן מתנקות לגמרי אחרי יום אחד"], a: 1,
            why: "עישון פוגע בדרכי הנשימה ובריאות הריאות, והנזק מצטבר עם הזמן." },
          { q: "איזה נזק עישון יכול לגרום לדרכי הנשימה?",
            o: ["שיפור ביכולת הנשימה והסבולת", "שיעול כרוני וקוצר נשימה", "הגברת הכושר הגופני", "אין שום נזק לדרכי הנשימה"], a: 1,
            why: "עישון גורם לשיעול כרוני, לקוצר נשימה ולירידה בכושר." }
        ] },
      { icon: "🧪", title: "החומר הממכר", story: "בתוך הקופסה יש חומר קטן עם כוח גדול.",
        qs: [
          { q: "איזה חומר בסיגריה גורם להתמכרות?",
            o: ["ויטמין C שנמצא בתפוזים", "ניקוטין", "סוכר טבעי מהטבק", "חלבון מהעשב"], a: 1,
            why: "ניקוטין הוא חומר ממכר. לכן קשה להפסיק לעשן גם כשרוצים מאוד." },
          { q: "למה קשה להפסיק לעשן?",
            o: ["כי הסיגריה טעימה מאוד", "כי הגוף מתרגל לניקוטין ונוצרת תלות", "כי זה מותר בחוק לכל הגילאים", "כי הטעם של הטבק חזק ומרגיע מאוד לאורך זמן"], a: 1,
            why: "הגוף והמוח מתרגלים לניקוטין, ולכן נוצרת תלות שגורמת לתשוקה חזקה ולתסמיני גמילה." }
        ] },
      { icon: "💨", title: "הסיגריה האלקטרונית", story: "מישהו מציג מכשיר קטן שנראה לא מזיק.",
        qs: [
          { q: "האם סיגריה אלקטרונית (וייפ) בטוחה לחלוטין?",
            o: ["כן, כי אין בה טבק בכלל ולכן אפשר להשתמש בה בלי דאגה", "לא, יש בה ניקוטין וסיכונים לבריאות", "כן, כי היא לא מכילה כלום מלבד אוויר נקי לחלוטין", "כן, אם משתמשים בה לעיתים רחוקות מאוד בזמן מסיבות"], a: 1,
            why: "מוצרי וייפ עלולים להכיל ניקוטין וחומרים שאינם בטוחים לנשימה, ויכולים להוביל להתמכרות." },
          { q: "מה אפשר לעשות במקום לעשן כשמרגישים לחץ?",
            o: ["לעשן פעם אחת כדי להירגע", "לדבר עם מבוגר מהימן", "להחביא את הבעיה ולא לדבר עליה", "לחזור על זה כל יום כדי להתרגל"], a: 1,
            why: "יש דרכים בריאות להתמודד עם לחץ, כמו שיחה עם מבוגר, ספורט או פעילות שמרגיעה." }
        ] },
      { icon: "🚭", title: "עשן של אחרים", story: "ליד הכניסה לבית הספר אדם מעשן.",
        qs: [
          { q: "מה קורה למי שנמצא ליד מישהו שמעשן?",
            o: ["הוא מוגן כי הוא לא מעשן בעצמו", "הוא נחשף לעשן ועלול להיפגע", "אין שום השפעה על מי שלא מעשן", "הוא מתחסן נגד עישון כל יום"], a: 1,
            why: "עישון פסיבי מזיק גם לילדים ולמבוגרים שאינם מעשנים." },
          { q: "איך מגנים על ילדים מעשן פסיבי בבית?",
            o: ["פותחים חלון ומדליקים סיגריה", "שומרים על הבית נקי מעשן", "מעשנים רק כשהילדים ישנים", "מזיזים את הילדים לחדר אחר"], a: 1,
            why: "העשן נשאר באוויר, בבגדים ובחפצים. הדרך הבטוחה היא בית וכלי רכב נקיים מעשן." }
        ] },
      { icon: "🗣️", title: "לומר לא", story: "חבר מושיט לך סיגריה ואומר: 'רק לנסות'.",
        qs: [
          { q: "מה התשובה הנכונה?",
            o: ["בסדר, רק פעם אחת", "לא תודה, אני לא מעשן", "אם כולם מעשנים, גם אני", "אגיד שאני אלרגי ואלך"], a: 1,
            why: "סירוב פשוט וברור הוא הדרך היעילה ביותר. אפשר להציע פעילות אחרת במקום." },
          { q: "חברה אומרת: 'כולם מעשנים, את לא רוצה להיות לבד?'. מה התשובה החכמה?",
            o: ["בסדר, אם כולם", "לא, אני רוצה לשמור על הבריאות", "אעשן מחר", "אגיד שזה לא מעניין אותי ואלך בלי לומר דבר"], a: 1,
            why: "לומר בביטחון מה אנחנו רוצים זה חזק יותר מלהיסחף אחרי הרוב, וזה גם יכול לעודד אחרים." }
        ] }
    ]
  },
  8: {
    name: "כיתה ח׳ · אלכוהול",
    rooms: [
      { icon: "🧠", title: "המוח שעדיין בבנייה", story: "על הדלת תמונה של מוח. צריך להבין למה מתבגרים רגישים במיוחד.",
        qs: [
          { q: "מה נכון לגבי שתיית אלכוהול בגיל צעיר?",
            o: ["היא מחזקת את הזיכרון ואת הריכוז", "היא בטוחה כי היא מחממת את הגוף", "היא עלולה לפגוע בהתפתחות המוח", "היא לא משפיעה על המוח בשום צורה"], a: 2,
            why: "המוח בגיל ההתבגרות עובר בנייה מהירה, ואלכוהול עלול להפריע לה ולפגוע בזיכרון, בלמידה ובקבלת החלטות." },
          { q: "מה נכון לגבי אלכוהול ושיקול הדעת?",
            o: ["הוא משפר שיקול דעת ותשומת לב", "הוא מקשה לזהות סכנה", "הוא מחזק את הביטחון בצורה מדויקת וברורה", "אין לו שום השפעה על שיקול הדעת בכלל"], a: 1,
            why: "אלכוהול פוגע ביכולת לזהות סכנה ולשקול החלטות, ולכן גם מי שמרגיש 'בסדר' עלול לטעות." }
        ] },
      { icon: "⚖️", title: "החוק", story: "על השולחן תיק עם חוקים. צריך לדעת מה מותר.",
        qs: [
          { q: "מה גיל המינימום לקנייה ולמכירה של אלכוהול בישראל?",
            o: ["16", "18", "21", "אין הגבלת גיל"], a: 1,
            why: "בישראל אסור למכור אלכוהול למי שטרם מלאו 18. זו הגנה על בריאות הנוער." },
          { q: "מישהו מבקש מכם לקנות לו אלכוהול כי הוא עדיין קטין. מה עושים?",
            o: ["קונים כי זה לא מסובך בכלל", "מסרבים, כי זה אסור בחוק", "קונים כמות קטנה בלבד בסוף", "מבקשים מחבר אחר לקנות במקום"], a: 1,
            why: "מכירת אלכוהול לקטינים אסורה, ואפשר לסרב בנחישות ולהסביר למה." }
        ] },
      { icon: "🧮", title: "מחשבון הכוסות", story: "בקבוק בירה על השולחן. צריך לחשב כמה אלכוהול יש בו.",
        qs: [
          { q: "בקבוק בירה של 500 מ״ל עם 5% אלכוהול. כמה יחידות שתייה סטנדרטיות יש בו בערך?",
            o: ["כחצי יחידה", "בערך יחידה אחת", "בערך שתיים", "בערך חמש יחידות"], a: 2,
            why: "500 × 0.05 = 25 מ״ל אלכוהול טהור, כ-20 גרם. יחידת שתייה סטנדרטית היא כ-10 גרם, ולכן יש כ-2 יחידות." },
          { q: "שוט וודקה (30 מ״ל, 40%) וכוס בירה (330 מ״ל, 5%) בערך מכילים:",
            o: ["כמות דומה של אלכוהול", "שוט מכיל פי 10 מהבירה", "הבירה מכילה פי 10 מהשוט", "אין קשר בין הכמויות"], a: 0,
            why: "השוט והבירה מכילים כמויות דומות, בערך יחידה עד יחידה וחצי כל אחד. לכן כוס קטנה יכולה להיות חזקה בדיוק כמו בקבוק." }
        ] },
      { icon: "🚑", title: "חבר שלא מגיב", story: "חבר שתה הרבה, הקיא ולא מגיב כמו שצריך.",
        qs: [
          { q: "מה עושים?",
            o: ["נותנים לו לישון ומשאירים אותו לבד", "נותנים לו קפה ושולחים אותו להתהלך", "מתקשרים ל-101 ולא משאירים לבד", "מנסים לגרום לו להקיא שוב ושוב"], a: 2,
            why: "שתייה מסוכנת עלולה לגרום להרעלה אלכוהולית. מתקשרים מיד ל-101 או ל-112, מניחים אותו על הצד ולא משאירים אותו לבד." },
          { q: "חבר נרדם אחרי שתייה ולא מתעורר. מה לא עושים?",
            o: ["בודקים שהוא נושם ושהוא מגיב לקול", "משאירים אותו לבד בחדר בלי לבדוק", "מניחים אותו על הצד כדי שלא ייחנק", "מתקשרים מיד לעזרה דרך 101"], a: 1,
            why: "לא משאירים אדם לבד. בודקים שהוא נושם, מניחים על הצד ומתקשרים לעזרה." }
        ] },
      { icon: "🚗", title: "הדרך הביתה", story: "מישהו שתה ומציע לנהוג אתכם הביתה כי 'הוא מרגיש בסדר'.",
        qs: [
          { q: "מה נכון?",
            o: ["מקבלים את ההצעה, הוא נראה בסדר", "מזמינים מונית או מתקשרים להורים", "נוסעים איתו ויושבים מאחור בשקט", "מחכים שיעבור לו קצת ואז נוסעים"], a: 1,
            why: "גם אחרי שתייה קטנה התגובות נפגעות. אף פעם לא נוסעים עם מי ששתה." },
          { q: "איך מגיעים הביתה בבטחה אחרי מסיבה?",
            o: ["ממתינים עד שמישהו 'יתפכח' ונוסעים", "מזמינים מונית או נוסעים עם מבוגר", "הולכים ברגל בלילה לבד ובחושך", "נוסעים עם חבר שנראה רגוע מאוד"], a: 1,
            why: "תכנון מראש, כמו מונית או נסיעה עם מבוגר פיכח, מונע סכנה לכולם." }
        ] }
    ]
  },
  9: {
    name: "כיתה ט׳ · סמים",
    rooms: [
      { icon: "🧠", title: "המוח", story: "על הדלת תמונה של מוח. צריך להבין מה סמים עושים לו.",
        qs: [
          { q: "מה נכון לגבי סמים והמוח?",
            o: ["הם משפרים ריכוז וזיכרון לטווח ארוך", "הם יכולים לשנות את פעולת המוח", "הם לא משפיעים על המוח בכלל ובשום צורה", "הם מחזקים את הזיכרון ואת הלמידה"], a: 1,
            why: "סמים משנים את הדרך שבה המוח פועל, ולכן עלולים להוביל להתמכרות ולפגיעה בלמידה ובקבלת החלטות." },
          { q: "מה קורה במוח כשמתפתחת התמכרות?",
            o: ["המוח מתחזק ומשתפר תמיד ובכל מצב", "משתנה מערכת התגמול במוח", "המוח לא משתנה בכלל ונשאר אותו דבר", "הזיכרון משתפר לטווח ארוך ויציב"], a: 1,
            why: "ההתמכרות משנה את מערכת התגמול במוח, ולכן מתגבר הרצון לחזור לשימוש גם כשהוא מזיק." }
        ] },
      { icon: "⚖️", title: "החוק", story: "על השולחן תיק עם חוקים ועונשים.",
        qs: [
          { q: "האם החזקה ושימוש בסמים אסורים בחוק בישראל?",
            o: ["לא, זה חוקי לגמרי וללא הגבלה", "כן, ברוב המקרים זה אסור בחוק", "רק אחרי גיל 18 ובתנאים מסוימים", "רק בחו״ל ולא בארץ בשום מקרה"], a: 1,
            why: "החזקה ושימוש בסמים עלולים להוביל להליך פלילי. הכללים תלויים בנסיבות, ולכן הכי בטוח להימנע לגמרי." },
          { q: "האם אפשר להיות מורשע פלילית על החזקת סם, גם בכמות קטנה?",
            o: ["לא, זה תמיד מותר בכל כמות שהיא", "כן, ייתכן הליך פלילי גם בכמות קטנה", "רק אם ההורים שלך יודעים על כך", "רק אם מדובר באלכוהול ולא בסמים"], a: 1,
            why: "החוק מסובך ותלוי בכמות ובנסיבות. הדרך הבטוחה היא להימנע לגמרי." }
        ] },
      { icon: "🚑", title: "מצב חירום", story: "חבר נראה מבולבל, לא מגיב ונושם בקושי אחרי שימוש בסם.",
        qs: [
          { q: "מה עושים מיד?",
            o: ["מחכים בשקט שהכול יעבור מעצמו", "מתקשרים ל-101 ומניחים על הצד", "נותנים לו מים ומשאירים אותו לבד", "מביאים לו קפה חם ושותים יחד"], a: 1,
            why: "זה מצב חירום שעלול להיות מסכן חיים. מתקשרים מיד ל-101 או ל-112, ומניחים את האדם על הצד. לא משאירים אותו לבד." },
          { q: "חבר מפסיק להגיב ונשימתו חלשה מאוד. מה עושים?",
            o: ["נותנים לו לשתות קצת מים ומחכים", "מתקשרים ל-101 או ל-112 מיד", "נותנים לו לנוח על הרצפה בעמידה", "חוזרים למסיבה ומספרים לאחרים"], a: 1,
            why: "זה מצב חירום. מתקשרים מיד ופועלים לפי הוראות המוקד עד שההצלה מגיעה." }
        ] },
      { icon: "🗣️", title: "לחץ חברתי", story: "מישהו אומר לך: 'רק פעם אחת, כדי להשתלב'.",
        qs: [
          { q: "מה הדרך הטובה ביותר לסרב?",
            o: ["ללכת משם בלי לומר כלום לאף אחד", "לומר לא תודה בביטחון", "להגיד שההורים שלך כבר מאשרים", "לשתוק ולהמתין שהוא ירגע לבד"], a: 1,
            why: "סירוב פשוט וברור עובד הכי טוב. אפשר גם להתרחק מהמקום ולבקש עזרה ממבוגר מהימן." },
          { q: "חבר טוען: 'זה לא מזיק, כולם עושים את זה'. מה נכון?",
            o: ["הוא צודק, אז בסדר גמור לגמרי", "שכולם עושים לא הופך את זה לבטוח", "צריך לשכנע את עצמך שזה בטוח באמת", "אפשר לקבל כדי לא להפסיד את החברים"], a: 1,
            why: "מה שהרבה אנשים עושים לא הופך את זה לבטוח. סירוב בביטחון הוא בחירה חזקה." }
        ] },
      { icon: "🤝", title: "חבר שצריך עזרה", story: "חבר שלך מתקשה עם שימוש בסמים.",
        qs: [
          { q: "מה הצעד הנכון?",
            o: ["לשתוק כדי לא לפגוע בו בשום צורה", "לספר למבוגר מהימן", "לנסות לעזור לבד בלי לספר לאף אחד", "לעודד אותו להמשיך כדי שיירגע קצת"], a: 1,
            why: "לא צריך לפתור את זה לבד. מבוגר מהימן או יועצת בית הספר יכולים לעזור, ובמצב דחוף מתקשרים ל-101." },
          { q: "מי יכול לעזור לחבר שמתקשה עם סמים?",
            o: ["רק הוא עצמו בלי עזרה מאף אחד", "מבוגר מהימן או גורם מקצועי", "אף אחד, זה עניין פרטי של החבר", "הזמנה לחברים לשתות איתו יחד"], a: 1,
            why: "עזרה מקצועית יכולה לעשות הבדל גדול. הפנייה מוקדמת היא הצעד החשוב ביותר." }
        ] }
    ]
  }
};

const JOIN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const KEY = "session";
const ROOM_COUNT = 5;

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
    players: {},          // pid -> { name, joinedAt, solved:[bool x5], progress:[מספר שאלות שנפתרו לכל חדר], attempts, rank }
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
  const pin = (headers && headers["x-admin-pin"]) || "";
  return pin === (process.env.ADMIN_PIN || "1234");
}
function totalQuestions(grade) {
  return GRADES[grade].rooms.reduce((sum, r) => sum + r.qs.length, 0);
}
function shuffle(arr) {
  const b = new Uint32Array(arr.length);
  randomFillSync(b);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = b[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function buildPerms(grade) {
  const perms = {};
  GRADES[grade].rooms.forEach((r, i) => r.qs.forEach((qq, j) => {
    perms[`${i}-${j}`] = shuffle([...Array(qq.o.length).keys()]);
  }));
  return perms;
}
// מחזיר לכל מיקום תצוגה את האפשרות המקורית. בלי סדר שמור (משחק ישן) הסדר נשאר כמו שהוא
function permOf(p, grade, i, j) {
  return (p.perms && p.perms[`${i}-${j}`]) || [...Array(GRADES[grade].rooms[i].qs[j].o.length).keys()];
}
function newPlayer(name, grade) {
  return {
    name,
    perms: buildPerms(grade),   // סדר תשובות אישי לכל תלמיד, כך שלכל אחד יש סדר שונה
    joinedAt: Date.now(),
    solved: Array(ROOM_COUNT).fill(false),
    progress: Array(ROOM_COUNT).fill(0),
    attempts: 0,
    rank: null
  };
}
function publicView(s, pid) {
  if (!s) return { status: "none" };
  const g = GRADES[s.grade];
  const total = totalQuestions(s.grade);
  const players = Object.entries(s.players)
    .map(([, p]) => ({
      name: p.name,
      solved: p.solved.filter(Boolean).length,
      answered: p.progress.reduce((a, b) => a + b, 0),
      rank: p.rank,
      joinedAt: p.joinedAt
    }))
    .sort((a, b) => (a.rank && b.rank) ? a.rank - b.rank : (a.rank ? -1 : b.rank ? 1 : (b.solved - a.solved) || (a.joinedAt - b.joinedAt)));
  const p = pid && s.players[pid];
  return {
    sessionId: s.id,
    status: s.status,
    grade: s.grade,
    gradeName: g.name,
    joinCode: s.status === "lobby" ? s.joinCode : undefined,
    totalQuestions: total,
    rooms: g.rooms.map(r => ({
      icon: r.icon, title: r.title, story: r.story, count: r.qs.length
    })),
    players,
    me: p ? {
      name: p.name,
      rooms: g.rooms.map((r, i) => ({
        qs: r.qs.map((qq, j) => ({ q: qq.q, o: permOf(p, s.grade, i, j).map(k => qq.o[k]) }))
      })),
      solved: p.solved,
      progress: p.progress,
      answered: p.progress.reduce((a, b) => a + b, 0),
      attempts: p.attempts,
      digits: p.solved.map((ok, i) => ok ? s.lockCode[i] : null),
      rank: p.rank
    } : null
  };
}
function adminView(s) {
  if (!s) return { status: "none" };
  const g = GRADES[s.grade];
  const players = Object.values(s.players).map(p => ({
    name: p.name, solved: p.solved, rank: p.rank, joinedAt: p.joinedAt, attempts: p.attempts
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

      // אסור שני תלמידים יהיו באותו שם במשחק. מי שחוזר מאותו מכשיר (אותו pid) מותר לו
      const taken = Object.entries(s.players).some(([id, p]) => id !== body.pid && p.name.trim().toLowerCase() === name.toLowerCase());
      if (taken) return json(400, { error: "השם הזה כבר תפוס במשחק, בחרו שם אחר" });

      let pid = body.pid && s.players[body.pid] ? body.pid : null;
      if (!pid) {
        pid = randomUUID();
        s.players[pid] = newPlayer(name, s.grade);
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
      const qi = Number(body.q);
      const r = GRADES[s.grade].rooms[room];
      if (!r) return json(400, { error: "חדר לא קיים" });
      // רק השאלה הבאה בחדר נחשבת. שאלה שכבר נפתרה לא נבדקת שוב
      if (p.solved[room] || qi !== p.progress[room]) return json(400, { error: "השאלה כבר נפתרה, רעננו את הדף" });
      const question = r.qs[qi];
      if (!question) return json(400, { error: "שאלה לא קיימת" });

      // התשובה שנבחרה היא מיקום בתצוגה. ממירים למיקום המקורי כדי לבדוק נכון
      const orig = permOf(p, s.grade, room, qi)[Number(body.choice)];
      if (orig === question.a) {
        p.progress[room] = qi + 1;
        const roomDone = p.progress[room] >= r.qs.length;
        if (roomDone) p.solved[room] = true;
        await store().setJSON(KEY, s);
        return json(200, {
          correct: true,
          why: question.why,
          roomDone,
          digit: roomDone ? s.lockCode[room] : null
        });
      }
      p.attempts += 1;
      await store().setJSON(KEY, s);
      return json(200, { correct: false, attempts: p.attempts });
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
      p.attempts += 1;
      await store().setJSON(KEY, s);
      return json(200, { correct: false, attempts: p.attempts });
    }

    return json(400, { error: "פעולה לא מוכרת" });
  } catch (err) {
    console.error(err);
    // מציגים את הסיבה האמיתית כדי שאפשר יהיה לאבחן בלי לחפש בלוגים
    return json(500, { error: "שגיאה בשרת: " + (err && err.message ? err.message : String(err)) });
  }
}
