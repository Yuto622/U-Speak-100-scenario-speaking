import { Scenario } from './types';

const categories = [
  "Travel", "Business", "Social", "Dining", "Shopping", 
  "Health", "Emergency", "Romance", "Job Interview", "Debate"
];

const generateScenarios = (): Scenario[] => {
  const scenarios: Scenario[] = [];
  let idCounter = 1;

  const templates = [
    { 
      cat: "Travel", 
      titles: ["Checking into a Hotel", "Asking for Directions", "Lost Luggage", "Booking a Tour", "Customs & Immigration", "Buying a Train Ticket", "Renting a Car", "Changing Currency", "Asking for Recommendations", "Complaining about Room"],
      titlesJa: ["ホテルのチェックイン", "道を尋ねる", "荷物の紛失", "ツアーの予約", "税関と入国審査", "電車の切符を買う", "レンタカーを借りる", "両替する", "おすすめを聞く", "部屋のクレーム"],
      questions: [
        "Good afternoon. Welcome to the Grand Hotel. Do you have a reservation with us today?",
        "Hello there! You look a bit lost. Can I help you find your way?",
        "I understand your bag didn't arrive on the carousel. May I see your baggage claim tag, please?",
        "Hello! We have tours to the mountains and the city center available. Which one are you interested in?",
        "Passport and arrival card, please. What is the purpose of your visit to the United States?",
        "Next, please. Where would you like to travel to today?",
        "Welcome to Hertz. Are you looking to rent a compact car or an SUV today?",
        "Hello. What currency would you like to exchange today, and how much?",
        "Hi! Are you looking for a good place to eat or some sightseeing spots?",
        "Front desk speaking. I understand there is an issue with your room. What seems to be the problem?"
      ]
    },
    { 
      cat: "Business", 
      titles: ["Project Update Meeting", "Negotiating a Deal", "Networking Event", "Giving a Presentation", "Asking for a Raise", "Calling a Client", "Job Interview Preparation", "Discussing Deadlines", "Office Small Talk", "Resigning from a Job"],
      titlesJa: ["プロジェクトの進捗報告", "取引の交渉", "異業種交流会", "プレゼンテーション", "昇給の交渉", "クライアントへの電話", "面接の準備", "締め切りの確認", "オフィスの雑談", "退職の申し出"],
      questions: [
        "Thanks for joining. Can you give me a quick status update on where we stand with the Alpha project?",
        "We've reviewed your proposal. While we like the product, the price is a bit high. Is there room for flexibility?",
        "Hi, I don't think we've met yet. I'm from the marketing department. What do you do?",
        "You're up next. Are you ready to present your findings to the board?",
        "Thanks for meeting with me. You mentioned you wanted to discuss your compensation?",
        "Hello, this is ABC Corp. How can I help you today?",
        "Let's practice. Tell me about a time you had to overcome a major challenge at work.",
        "The client is pushing for an earlier launch. Do you think we can hit the deadline by Friday?",
        "Good morning! How was your weekend? Did you do anything fun?",
        "I see you requested a meeting. Is everything okay with your current role?"
      ]
    },
    { 
      cat: "Social", 
      titles: ["Meeting New People", "Discussing Hobbies", "Inviting a Friend Out", "Talking about Movies", "Gossiping (Polite)", "Family Gathering", "Apologizing to a Friend", "Planning a Party", "Talking about Sports", "Reconnecting with Old Friend"],
      titlesJa: ["初対面の挨拶", "趣味の話", "友人を誘う", "映画の話", "噂話（丁寧に）", "家族の集まり", "友人への謝罪", "パーティーの計画", "スポーツの話", "旧友との再会"],
      questions: [
        "Hi! I'm Sarah's friend. I don't think we've met before. What's your name?",
        "So, what do you usually like to do on the weekends when you're not working?",
        "Hey! I was thinking of trying that new Italian place downtown on Friday. Do you want to come?",
        "Have you seen the new Marvel movie yet? Everyone is talking about the ending!",
        "Did you hear about what happened to John yesterday? I hope he's okay.",
        "It's so good to see everyone. How has your job been going lately?",
        "Hey, I really need to talk to you about what I said yesterday. Can I apologize?",
        "For Sarah's birthday, should we do a surprise party or just a nice dinner?",
        "Did you catch the game last night? That final goal was incredible!",
        "Oh my gosh! It's been years! How have you been? What are you up to these days?"
      ]
    },
    { 
      cat: "Dining", 
      titles: ["Ordering Dinner", "Asking for the Bill", "Dietary Restrictions", "Complaining about Food", "Booking a Table", "Paying Separately", "Asking for Recommendations", "Ordering Drinks", "Fast Food Drive-thru", "Tipping Etiquette"],
      titlesJa: ["夕食の注文", "お会計", "食事制限について", "料理へのクレーム", "席の予約", "別々の会計", "おすすめを聞く", "飲み物の注文", "ドライブスルー", "チップのマナー"],
      questions: [
        "Good evening. Are you ready to order, or do you need a few more minutes?",
        "Certainly. Was everything to your satisfaction tonight?",
        "I see. Do you have any allergies or dietary restrictions our chef should know about?",
        "I'm so sorry to hear that. What exactly is wrong with your dish?",
        "Thank you for calling La Bella. For what date and time would you like to book a table?",
        "Sure thing. Would you like to split the bill evenly, or pay for your own items?",
        "If you like spicy food, the curry is excellent. Or are you in the mood for something lighter?",
        "Can I get you started with something to drink? Maybe a glass of wine or some sparkling water?",
        "Welcome to Burger King. May I take your order?",
        "In the US, it is customary to tip. How much would you like to leave for the service?"
      ]
    },
    { 
      cat: "Shopping", 
      titles: ["Returning an Item", "Asking for Size", "Bargaining/Haggling", "Looking for a Gift", "Grocery Shopping", "Trying on Clothes", "Electronics Store", "Payment Issues", "Asking for a Discount", "Window Shopping Chat"],
      titlesJa: ["商品の返品", "サイズを尋ねる", "値切り交渉", "プレゼント探し", "食料品の買い物", "試着する", "家電量販店で", "支払いのトラブル", "割引を頼む", "ウィンドウショッピング"],
      questions: [
        "I can help with that return. Do you have your receipt with you?",
        "That jacket looks great. Would you like to try it in a different size?",
        "The price is $50, but for you, maybe I can do a little better. What's your offer?",
        "Are you looking for a gift for him or her? And what's the occasion?",
        "Excuse me, do you know which aisle the organic milk is in?",
        "How do those jeans fit? Are they comfortable around the waist?",
        "Are you looking for a laptop for gaming or just for work and browsing?",
        "I'm sorry, your card was declined. Do you have another form of payment?",
        "This shirt has a small stain on the collar. Could you give me a discount on it?",
        "That bag in the window is gorgeous, isn't it? But look at that price tag!"
      ]
    },
    { 
      cat: "Health", 
      titles: ["Doctor's Appointment", "At the Pharmacy", "Calling an Ambulance", "Describing Symptoms", "Dentist Visit", "Gym Membership", "Talking to a Trainer", "Buying Vitamins", "Mental Health Check-in", "Scheduling a Surgery"],
      titlesJa: ["医師の診察", "薬局にて", "救急車を呼ぶ", "症状の説明", "歯科検診", "ジムの入会", "トレーナーとの会話", "ビタミンの購入", "メンタルヘルスの相談", "手術の予約"],
      questions: [
        "Good morning. What seems to be the problem that brought you in today?",
        "Here is your prescription. Do you have any questions about how to take this medication?",
        "911, what is your emergency?",
        "So, how long have you been feeling this pain in your chest?",
        "Open wide, please. Have you been feeling any sensitivity in your teeth lately?",
        "Welcome to Gold's Gym. Are you interested in our monthly pass or the annual membership?",
        "To build a plan for you, I need to know: what is your main fitness goal right now?",
        "Are you looking for a general multivitamin or something specific like Vitamin C?",
        "It's safe to talk here. How have you been feeling emotionally this past week?",
        "We have an opening for the procedure next Tuesday. Does that work for you?"
      ]
    },
    { 
      cat: "Emergency", 
      titles: ["Reporting a Crime", "Car Accident", "Lost Passport", "Fire Emergency", "Medical Emergency", "Natural Disaster Info", "Contacting Embassy", "Lost Child", "Stolen Wallet", "Police Interaction"],
      titlesJa: ["犯罪の通報", "交通事故", "パスポート紛失", "火事の通報", "医療緊急事態", "自然災害の情報", "大使館への連絡", "迷子", "財布の盗難", "警察とのやり取り"],
      questions: [
        "Police Department. Can you tell me exactly what happened?",
        "Are you okay? Do you need me to call an ambulance or the police?",
        "I lost my passport! I have a flight tomorrow. What should I do?",
        "Fire Department! What is the address of the fire?",
        "Is he breathing? Tell me, is the patient conscious?",
        "This is an emergency alert. There is a hurricane warning. Do you have a safe place to go?",
        "Hello, American Embassy. How can we assist you today?",
        "Don't worry, we will find your parents. What were they wearing?",
        "Officer, my wallet was just stolen on the subway! Can you help me?",
        "License and registration, please. Do you know how fast you were going?"
      ]
    },
    { 
      cat: "Romance", 
      titles: ["First Date", "Breaking Up", "Proposing", "Anniversary Dinner", "Discussing Future", "Resolving Conflict", "Planning a Trip Together", "Meeting the Parents", "Flirting at a Bar", "Expressing Feelings"],
      titlesJa: ["初デート", "別れ話", "プロポーズ", "記念日ディナー", "将来の話", "喧嘩の仲直り", "旅行の計画", "両親への挨拶", "バーでのナンパ", "気持ちを伝える"],
      questions: [
        "I've been looking forward to this all week. You look amazing! Shall we grab a table?",
        "Listen, we need to talk. I've been feeling like things aren't working out lately.",
        "We've been together for three years now, and I have something important to ask you.",
        "Happy Anniversary, darling! Can you believe it's been five years?",
        "Where do you see yourself living in five years? Do you want to stay in this city?",
        "I don't want to fight anymore. Can we just sit down and talk this through calmly?",
        "If we go to Europe this summer, do you want to visit Paris or Rome first?",
        "Mom, Dad, I'd like you to meet my partner. We're a bit nervous!",
        "Is this seat taken? You have a really great smile, by the way.",
        "I have to tell you something. I think I'm falling in love with you."
      ]
    },
    { 
      cat: "Job Interview", 
      titles: ["Introduction", "Strengths & Weaknesses", "Handling Conflict", "Salary Expectation", "Why this Company?", "Previous Experience", "Asking Questions", "Follow-up Call", "Remote Work Discussion", "Leadership Style"],
      titlesJa: ["自己紹介", "長所と短所", "対立への対処", "給与の希望", "志望動機", "これまでの経験", "逆質問", "面接後のフォロー", "リモートワークについて", "リーダーシップスタイル"],
      questions: [
        "Welcome. To start off, could you please tell me a little bit about yourself?",
        "What would you say is your greatest professional strength?",
        "Tell me about a time you had a disagreement with a coworker. How did you handle it?",
        "What are your salary expectations for this role?",
        "We have many applicants. Why do you want to work for our company specifically?",
        "Can you walk me through your experience at your last job?",
        "That concludes my questions. Do you have any questions for us?",
        "Hi, I'm calling to follow up on my interview last week. Do you have any updates?",
        "This role is hybrid. How do you handle time management when working remotely?",
        "How would you describe your leadership style when managing a team?"
      ]
    },
    { 
      cat: "Debate", 
      titles: ["AI vs Human", "Climate Change", "Remote Work vs Office", "Social Media Impact", "Space Exploration", "Universal Basic Income", "Education Systems", "Future of Transportation", "Privacy vs Security", "Art vs Science"],
      titlesJa: ["AI対人間", "気候変動", "リモート対オフィス", "SNSの影響", "宇宙開発", "ベーシックインカム", "教育制度", "交通の未来", "プライバシーと安全", "芸術と科学"],
      questions: [
        "Some say AI will replace human creativity. Do you agree or disagree?",
        "Is individual action enough to stop climate change, or do we need strict government bans?",
        "Do you think remote work is actually more productive, or does it destroy company culture?",
        "Is social media doing more harm than good to society?",
        "Should we spend billions on space exploration when we have so many problems on Earth?",
        "Do you believe a Universal Basic Income would make people lazy?",
        "Is the current traditional education system outdated for the modern world?",
        "In the future, should human drivers be banned in favor of autonomous vehicles?",
        "Should we sacrifice our digital privacy for the sake of national security?",
        "Which is more important for human progress: Art or Science?"
      ]
    }
  ];

  templates.forEach(t => {
    t.titles.forEach((title, index) => {
      scenarios.push({
        id: `sc-${idCounter++}`,
        category: t.cat,
        title: title,
        titleJa: t.titlesJa[index] || title,
        initialQuestion: t.questions?.[index] || "Hello! Shall we start the conversation?",
        prompt: `Roleplay a scenario where we are ${title.toLowerCase()}. You are the tutor/counterpart. Keep it engaging.`,
        icon: t.cat
      });
    });
  });

  return scenarios;
};

export const SCENARIOS = generateScenarios();
export const SCENARIO_CATEGORIES = categories;