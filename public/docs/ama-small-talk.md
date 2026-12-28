# Vozango Chat Small Talk

Replies for greetings, thanks and other casual messages in the "Ask Vozango" chat. The chat loads this file before it searches the answers in `src/data/chatKnowledge.ts`, so an edit here changes the chat without touching code. If the file cannot be loaded, a few built-in replies are used.

How it works:

- Each `##` heading is one group, with a `Triggers:` line, one or more `Reply:` lines and an optional `Links:` line.
- Triggers are separated by commas. Capitals, punctuation, apostrophes, emoji and stretched letters ("hiiii") do not matter.
- A message counts as small talk only when all of its words are covered by triggers and ignored words. "help" matches; "help with pricing" goes to the knowledge base.
- When a message combines groups ("hi, thanks, bye"), the group lowest in this file wins.
- With several `Reply:` lines, the message wording decides which one is used.
- Links must be site paths (`/contact-us`) or https addresses. Anything else is dropped. At most 3 are shown. A reply without links shows the topic buttons instead.

Ignored words: there, sir, madam, maam, ji, friend, buddy, dear, everyone, guys, again, so, much, very, please, bhai, dost

## Confirmations

Triggers: yes, yeah, yep, yup, sure, alright, all right, right, fine, cool, nice, good, awesome, perfect, got it, i see, understood, makes sense, sounds good, done, no, nope, nah, no thanks, no thank you, nothing, not now, thats all, hm, hmm, ठीक, ठीक है, ठीक आहे, अच्छा, हाँ, हां, हो, बरं, नहीं, नाही, theek hai, thik hai, thik ahe, accha, acha, haan, ho, nahi
Reply: Got it. Ask me anything else about Vozango whenever you like.

## Acknowledgements

Triggers: ok, okay, okk, k, kk, great
Reply: You're welcome! If you have another question about Vozango, just ask.

## Greetings

Triggers: hi, hii, hello, helo, hey, heya, hiya, hey ya, yo, greetings, good morning, good afternoon, good evening, good day, morning, evening, hi vozango, hello vozango, hey vozango, hi team, hello team, hi all, hello all
Reply: Hi! I'm the Vozango assistant. I can help with pricing, setup, SDKs, features, security and data residency. What would you like to know?

## Greetings (Hindi)

Triggers: नमस्ते, हेलो, हैलो, प्रणाम, सुप्रभात, शुभ प्रभात, शुभ संध्या, namaste, namasthe, pranam, suprabhat
Reply: नमस्ते! Vozango में आपका स्वागत है। कीमत, सेटअप, SDK या सुरक्षा के बारे में पूछिए। मेरी जानकारी अंग्रेज़ी में है, इसलिए कृपया सवाल अंग्रेज़ी में लिखें।
Links: [How It Works](/analytics/how-it-works) · [Pricing](/pricing) · [Contact](/contact-us)

## Greetings (Marathi)

Triggers: नमस्कार, हाय, हॅलो, राम राम, शुभ सकाळ, शुभ दुपार, शुभ संध्याकाळ, namaskar, namaskaar, ram ram, shubh sakal
Reply: नमस्कार! Vozango मध्ये आपलं स्वागत आहे. किंमत, सेटअप, SDK किंवा सुरक्षा याबद्दल विचारा. माझी माहिती इंग्रजीत आहे, म्हणून कृपया प्रश्न इंग्रजीत लिहा.
Links: [How It Works](/analytics/how-it-works) · [Pricing](/pricing) · [Contact](/contact-us)

## Check-ins

Triggers: how are you, how are you doing, how are you today, how r u, how are u, hows it going, how is it going, how do you do, whats up, what is up, wassup, sup, hows your day, how is your day, you good, are you ok, are you there, anyone there, nice to meet you, pleased to meet you
Reply: I'm here and ready to help, thanks for asking. What would you like to know about Vozango?

## Check-ins (Hindi)

Triggers: कैसे हो, कैसे हैं, आप कैसे हैं, आप कैसे हो, क्या हाल है, kaise ho, kaise hain, kaise hai, aap kaise hain, aap kaise ho, kya haal hai, kya haal, kya chal raha hai
Reply: मैं मदद के लिए तैयार हूँ, पूछने के लिए धन्यवाद! Vozango के बारे में क्या जानना चाहेंगे? कृपया सवाल अंग्रेज़ी में लिखें।

## Check-ins (Marathi)

Triggers: कसे आहात, कसा आहेस, कशी आहेस, तुम्ही कसे आहात, काय चाललंय, काय चालू आहे, कसं काय, kase ahat, kasa ahes, kashi ahes, kasa kay, kay challay, kay chalu ahe
Reply: मी मदतीसाठी तयार आहे, विचारल्याबद्दल धन्यवाद! Vozango बद्दल काय जाणून घ्यायचं आहे? कृपया प्रश्न इंग्रजीत लिहा.

## Apologies

Triggers: sorry, im sorry, i am sorry, so sorry, my bad, my mistake, apologies, oops, pardon, माफ करना, माफ़ करना, माफ करा, क्षमा करें, maaf karna, maaf kara
Reply: No problem at all. What would you like to know about Vozango?

## Tests

Triggers: test, testing, test test, testing testing, test message, this is a test, just testing, testing 123, testing 1 2 3, test 123, 123, 1 2 3, ping, check, mic check
Reply: The chat is working. Try a question such as "Is there a free trial?"

## Humour

Triggers: tell me a joke, joke, jokes, a joke, another joke, say something funny, make me laugh, haha, hahaha, ha ha, hehe, lol, lmao, rofl, i love you, will you marry me, sing a song, चुटकुला सुनाओ, विनोद सांग, joke sunao
Reply: Why did the funnel feel sad? Everyone kept dropping off before the end.
Reply: My favourite joke is the tracking plan that "we'll document later".

## About The Assistant

Triggers: who are you, who r u, what are you, whats your name, what is your name, your name, are you a bot, are you a robot, are you an ai, are you ai, are you human, are you a human, are you real, are you a real person, is this a bot, am i talking to a bot, robot, who made you, who created you, आप कौन हैं, आप कौन हो, तुम कौन हो, तुम्ही कोण आहात, तू कोण आहेस, aap kaun ho, tum kaun ho, tu kon ahes
Reply: I'm Vozango's automated assistant, not a person. I answer questions using the information published on this website: pricing, setup, SDKs, features, security, and where to find things. For anything not covered, the Contact page is the best place to get help.
Links: [About Vozango](/about) · [Contact](/contact-us)

## Help

Triggers: help, help me, i need help, need help, can you help, can you help me, could you help me, i have a question, i have a doubt, question, can i ask a question, can i ask something, what can you do, what can i ask, what can i ask you, what do you do, how can you help, how can you help me, menu, मदद, मदद करो, मदद चाहिए, मदत, मदत करा, मदत हवी आहे, madad, madad chahiye, madat, madat kara
Reply: I answer questions using the information published on this website: pricing, setup, SDKs, features, security, and where to find things. For example: "How do I install it?" For anything not covered, the Contact page is the best place to get help.
Links: [Documentation](/docs) · [Pricing](/pricing) · [Contact](/contact-us)

## Talk To A Person

Triggers: human, agent, live agent, live chat, real person, talk to a human, talk to human, talk to a person, talk to someone, talk to an agent, talk to agent, speak to a human, speak to human, speak to a person, speak to someone, speak to an agent, speak with someone, connect me to a human, connect me to an agent, i want to talk to someone, i want to talk to a human, i want to speak to someone, can i talk to someone, can i talk to a human, can i speak to someone, customer care, call me
Reply: I can't connect you to a person in this chat, but the Vozango team can help. Use the Contact page, email support@vetra.oxo1.com, or book a demo to speak with someone.
Links: [Contact](/contact-us) · [Book a Demo](/book-a-demo)

## Thanks

Triggers: thanks, thank you, thank u, thankyou, thanku, thx, thnx, tnx, ty, tysm, thanks a lot, thanks a ton, thank you a lot, many thanks, much appreciated, appreciate it, appreciated, thanks for your help, thank you for your help, thanks for the help, thanks vozango, thanks team, that helped, that was helpful, very helpful, helpful, good job, great job, well done, good bot
Reply: You're welcome! If you have another question about Vozango, just ask.

## Thanks (Hindi)

Triggers: धन्यवाद, शुक्रिया, बहुत धन्यवाद, बहुत बहुत धन्यवाद, बहुत शुक्रिया, dhanyavad, dhanyawad, dhanyavaad, shukriya, bahut dhanyavad
Reply: आपका स्वागत है! Vozango के बारे में और कुछ जानना हो तो ज़रूर पूछिए।

## Thanks (Marathi)

Triggers: आभार, आभारी आहे, खूप धन्यवाद, खूप आभार, मनापासून धन्यवाद, khup dhanyavad, khup abhar, abhari ahe
Reply: आपलं स्वागत आहे! Vozango बद्दल आणखी काही विचारायचं असेल तर नक्की विचारा.

## Farewells

Triggers: bye, bye bye, byebye, goodbye, good bye, cya, see you, see ya, see you later, see you soon, talk to you later, talk later, ttyl, take care, good night, goodnight, gn, have a good day, have a nice day, have a great day, अलविदा, फिर मिलेंगे, शुभ रात्रि, शुभ रात्री, पुन्हा भेटू, भेटू, येतो, alvida, phir milenge, punha bhetu
Reply: Thanks for stopping by. If you need anything else, I'm here. You can also reach the team from the Contact page.
Links: [Contact](/contact-us)
