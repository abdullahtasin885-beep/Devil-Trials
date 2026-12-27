# Devil Trials · শয়তানের পরীক্ষা

১০টি স্তরের খুব কঠিন প্ল্যাটফর্মার গেম। প্রতিটি স্তরে নতুন ফাঁদ: নকল মাটি, লুকানো সেতু, মাটি থেকে ওঠা কাঁটা, উপর থেকে পড়া চাপা, উল্টো নিয়ন্ত্রণ, অন্ধকার, চলমান করাত, নকল দরজা। কোনো চেকপয়েন্ট নেই, এক ভুলে স্তরের শুরু থেকে আবার।

## চালানো

**সবচেয়ে সহজ:** `index.html` ফাইলে ডাবল-ক্লিক করুন।

**লোকাল সার্ভারে (বেশি নির্ভরযোগ্য):**
```
cd Devil-Trials
python -m http.server 8000
```
তারপর ব্রাউজারে `http://localhost:8000` খুলুন।

## নিয়ন্ত্রণ

| কাজ | PC | মোবাইল |
|---|---|---|
| সরা | ← → বা A D | স্ক্রিনের নিচের বাম/ডান অর্ধেকে স্পর্শ |
| লাফ | Space, ↑ বা W | স্ক্রিনের উপরের অংশে ট্যাপ |
| বিরতি | P বা Esc | HUD-এর II বোতাম |
| স্তর রিস্টার্ট | R | — |

## ফোল্ডার

```
index.html          মূল পাতা (সব স্ক্রিনের কাঠামো)
css/
  tokens.css        রং, স্পেসিং, ছায়া: পুরো ডিজাইনের একমাত্র উৎস
  base.css          রিসেট, ফোকাস, কম-গতি সেটিংস
  hud.css           ওপরের প্যানেল, বার্তা, ঝলক
  screens.css       কার্ড, বাটন, স্তর-গ্রিড, সেটিংস
js/
  config.js         গতি, মাপ, বাংলা বাক্য
  storage.js        অগ্রগতি ও সেটিংস সংরক্ষণ (localStorage)
  audio.js          ছোট সাউন্ড ইফেক্ট (কোনো ফাইল ছাড়া)
  levels.js         রঙের থিম ও ১০টি স্তরের নকশা
  input.js          কিবোর্ড ও টাচ ইনপুট
  world.js          খেলোয়াড়ের পদার্থবিদ্যা ও ফাঁদের যুক্তি
  render.js         সব আঁকার কাজ (canvas)
  ui.js             স্ক্রিন বদল, HUD, লেভেল-গ্রিড
  game.js           অবস্থা (state) ও মূল লুপ
  main.js           শুরু করার জায়গা
```

## নিজের স্তর যোগ করা

`js/levels.js`-এ `DT.LEVELS` অ্যারেতে নতুন একটি বস্তু যোগ করুন:

```js
{ name: 'নতুন স্তর', hint: 'একটি ইঙ্গিত।', theme: 'ice',
  start: [40, 440], goal: [880, 450],
  items: [
    ['solid', 0, 500, 300, 40],      // x, y, প্রস্থ, উচ্চতা
    ['spike', 340, 482, 40],         // x, উপরের y, প্রস্থ
  ] }
```

উপলব্ধ ফাঁদ ও তাদের বিন্যাস `js/levels.js`-এর উপরের মন্তব্যে লেখা আছে। থিম: `night`, `ember`, `ice`, `toxic`, `void`।

## GitHub-এ তোলা

```
git init
git add .
git commit -m "Devil Trials v2"
git branch -M main
git remote add origin https://github.com/abdullahtasin885-beep/Devil-Trials.git
git push -u origin main
```

যদি রিপোজিটরিতে আগে থেকে ফাইল থাকে এবং push না হয়, আগে এটি চালান:
```
git pull origin main --allow-unrelated-histories
```
তারপর আবার `git push -u origin main`।

**GitHub Pages-এ অনলাইনে খেলতে:** রিপোজিটরির Settings → Pages → Source: `Deploy from a branch`, Branch: `main`, Folder: `/ (root)` → Save। কয়েক মিনিট পর লিংক পাওয়া যাবে: `https://abdullahtasin885-beep.github.io/Devil-Trials/`

## প্রযুক্তি

শুধু HTML, CSS ও JavaScript। কোনো বাইরের লাইব্রেরি বা ইনস্টল লাগে না।
