# 01 — HR and Behavioural Round

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What the HR and managerial rounds check

A technical round checks if you know the work. The HR round and the managerial round check something different. They want to know if you will fit in the team, and if you will stay. They look at six things. The first is communication. Can you say your point in a simple and clear way? You do not need perfect English, you need clear English. The second is attitude. Are you positive about problems and people, and ready to learn? The third is honesty. Does your resume match your answers, and do you accept it when you do not know something? The fourth is stability. They want to know if you will leave quickly, and if your reason for a change is a good one. The fifth is culture fit, which means how you work in a team, how you take feedback and how you take ownership. The sixth is salary and joining date. Is your expectation in their budget, and when can you join? The managerial round is with a team lead or a manager. They ask about real situations, like a deadline, a conflict, a mistake and ownership. You answer these with the STAR method.

---

### 2. The STAR method

When someone says "Tell me about a time when...", your answer should be a short story with a clear shape. STAR gives you this shape. S is Situation. Say which project it was and what the background was, in one or two lines. T is Task. Say what your responsibility or the problem was, in one or two lines. A is Action. Say what you did. This is the longest part, about three to five lines. R is Result. Say what came out of it, with a number if you have one, and what you learned, in one or two lines.

Your best story is the Kafka request-reply in PLMS. The Situation is the bag counter and MRP printing system. An operator sends a command from the central UI to the hardware. The central system is on Azure, the hardware is connected to a local server in the plant, and Kafka is in the middle. The Task is that the UI had to show the real result, which is whether the hardware got the command. But Kafka is asynchronous. When you send a message, you only know that Kafka got it, and you do not know what happened at the hardware. In the Action, I built a request-reply flow on Kafka. Every command gets a unique correlation ID. On the central side, I made a `CompletableFuture` and kept it in a map, with the correlation ID as the key. The local server sends the command to the hardware, and sends the result back on Kafka with the same correlation ID. The central side reads the response, takes the future from the map and completes it. I also added a 10-second timeout, so if no reply comes, the future completes with a timeout and is removed from the map. The Result is that the operator sees the real hardware status, and not just "message sent". The user never waits forever, and the map does not keep growing. While you tell a story, say "I" for your own work and "we" for the team's work. Spend the most time on the Action, and end with one line about what you learned. The full script and the cross-questions for this story are in `Interview-Scripts.md`, in Sections 6 and 7.

---

### 3. Golden rules

There are eight simple rules. First, never say anything bad about your current company, even if there are real problems. The interviewer thinks, "Tomorrow he will talk badly about us too". Always give a reason that looks forward, like "I want to grow in...". Second, be honest. If you do not know something, say, "I haven't worked on it yet, but...". A lie gets caught in the follow-up questions, and then they doubt everything else you said. Third, keep your answers between 60 and 90 seconds. If it is too short, it looks like you said nothing. If it is too long, the interviewer gets bored, and they will ask if they want to know more. Fourth, keep a positive tone. If you talk about a mistake or a weakness, end with what you do differently now. Fifth, give real examples. "I am hardworking" means nothing, but "I built the bag counter system end to end" means a lot. Sixth, say numbers with the word "around", like "around 30 plants" or "around 30% less load". Seventh, match your resume, and be ready for two or three questions on every line of it. Eighth, do not memorize the words. Remember the points, because a memorized answer sounds like a robot.

---

### 4. Talking about salary

First, learn the terms. CTC means Cost to Company. It is the total amount the company spends on you in a year. It includes the fixed pay, the variable pay or bonus, the employer's PF, gratuity, insurance and more. The fixed part is the pay you are sure to get every month. The variable part is a performance bonus or incentive, and it is not sure. In-hand is the money that comes to your account after tax and PF. It is much less than the CTC. When you get an offer, ask for the breakup. Ask how much is fixed, how much is variable, and on what basis the variable is paid. For example, in an offer of 10 LPA, if 2 LPA is variable, then only 8 LPA is sure.

Now prepare before you talk. Do market research on AmbitionBox, Glassdoor, Naukri and LinkedIn, and ask your friends. Find out what people get with 2.5 years of experience, with Java, Spring Boot, Kafka and React, in your city. When you switch jobs, a hike of 30 to 50% is normally seen as fine, but it depends on the company and your skills. Say a range, not one number. The lower number of your range must also be fine for you, because the company often picks that one. It is also fine to ask them first, "What is the budget for this role?" Never lie about your current CTC. It is checked with payslips, bank statements and background verification, and the offer can be cancelled if you are caught. Negotiate politely, with reasons like your skills and the market data, and do not insist. A good sentence to use is, "My current CTC is ___ LPA. Based on my experience and the market, I'm expecting between ___ and ___ LPA, but I'm open to discussion for the right role."

---

### 5. Notice period, and how to talk about it honestly

HR asks about the notice period in almost every call, because they need to know when you can start. Many candidates get into trouble here. They say "one week" or "I have already resigned" to sound good, and then the story breaks at the offer stage. Here is how to handle it.

**First, find your real notice period.** Check your offer letter, your appointment letter, your confirmation or promotion letter, and the HR policy or portal. If none of them gives a fixed notice period, you are in a good position. Also quietly ask a colleague who left recently how many days they actually served. The real practice matters more than the paper.

**Never lie about it.** Do not say "I have already resigned" or "I have already discussed it with my company" if it is not true. At the offer stage, HR often asks for your resignation acceptance email or your last working day. Background verification also checks your relieving letter dates. If something does not match, the offer can be cancelled, even after you join.

**It is normal not to resign before the offer.** Most people resign only after they get the offer letter. So say it clearly: "I'll resign as soon as I get the offer, and I can join within 15 days." This is true, and HR is used to hearing it.

**Give your best case and your worst case.** "Within 15 days" is your best case. If the release can take longer, say it early: "In the worst case, it will be around 30 days." Then you never break a promise. When HR asks for an exact date, give a date you are sure of, not your best day. Joining early is always welcome, but joining late breaks trust.

**Say why 15 days is realistic.** Good reasons are that there is no fixed notice period in your offer letter, people who left recently got an early release, and your work is documented, so the handover is quick. Do not say "nobody depends on me", because it makes you sound unimportant. Say "my handover is easy".

**Keep a backup plan.** If your company asks you to stay longer, you can adjust your pending leaves against the notice. You can also ask about a notice buyout. That means you pay the salary for the remaining days, and the company releases you early. Some new employers pay it for you, mostly when the role is urgent.

**Offer letter versus HR policy.** Suppose your signed offer letter says one month, and a later HR policy says three months. The signed document usually matters more, and a company cannot change your notice period without your agreement. But if your offer letter says "you will follow company policies as updated from time to time", and you accepted the new policy, it becomes a grey area. In practice, this is solved by talking, not in court, because the company can hold your relieving letter and final settlement. So refer politely to your signed letter, offer a full handover, and adjust your leaves or discuss a buyout. This is general information, not legal advice.

**When you resign, get everything in writing.** Send the resignation by email, and request the early release in the same email, for example, "I request an early release within 15 days. I will complete a full handover." Ask for your last working day to be confirmed by email. Never leave without your relieving letter and experience letter, because background verification checks them.

**Keep every profile the same.** Your resume, Naukri, LinkedIn, portfolio and emails should all say the same joining time, or HR will ask why they differ. On Naukri, "15 days or less" is right. Do not write "Serving notice" or "Immediate joiner", because neither is true until you resign.

---

### 6. English tips for the interview

You do not need perfect English. You need clear English. If the interviewer understands you, an accent or a small grammar mistake does not matter. Use short sentences, with one idea in each. For example, "I built the API. It sends the command to Kafka." Long sentences are where the grammar goes wrong. It is fine to pause. Two or three seconds of silence is much better than "umm... aaa...". Speak slowly, because when you are nervous, your speed goes up by itself. Do not say "basically" or "actually" in every line. Do not think in Hindi and then translate word by word. Keep ready sentences in your mind, and that is what Part 2 is for. Practise speaking for 15 to 20 minutes every day. Record yourself on your phone, listen, and improve.

Some bridge phrases help you take time and handle hard questions. When you need time to think, say, "Let me think for a second," or "That's a good question." When you did not understand, say, "Could you please repeat the question?" or "Do you mean ___?" When you have not used something directly, say, "I haven't used it directly, but my understanding is..." When you are not fully sure, say, "I'm not fully sure, but I think..." When you want to give an example, say, "Let me give you an example from my project." When you get stuck in the middle, say, "Sorry, let me say that again." And to finish an answer, say, "So, in short, ..."

---

### 7. Online interview setup and body language

For an online interview, get ready 15 minutes early. You need a stable internet connection, and a mobile hotspot as a backup. Keep the laptop charged or plugged in. Use headphones with a mic, in a quiet room with a plain background. Put the camera at the level of your eyes, with the light in front of your face and not a window behind you. Test the meeting link, whether it is Teams, Zoom or Meet, before the time, and check that your name shows correctly. Turn off the notifications, put your phone on silent and close the extra tabs. Keep your resume, water, and a paper and pen in front of you, and wear a formal or semi-formal shirt. For body language, sit straight and keep a light smile. When you speak, look at the camera, not at your face on the screen, because this feels like eye contact. When you listen, nod a little, and do not cut in. Do not read from notes, because the eyes show it. For an office interview, reach 15 minutes early and take two copies of your resume.

---

### 8. What to ask the interviewer

At the end, you will almost always hear, "Do you have any questions for us?" Never say no, because it looks like you have no interest. Keep two or three questions ready. You can ask what a typical day looks like in this role, what tech stack the team uses, how the team is built and who you would work with, what they expect from you in the first three months, and what the next steps in the process are. Do not ask about salary, leave or work from home in a technical or manager round. Ask those in the HR round or when you get the offer.

---

### Quick revision

- HR checks communication, attitude, honesty, stability, culture fit and salary
- STAR means Situation, Task, Action (the longest part) and Result
- Your best STAR story is the Kafka request-reply
- Never say anything bad about your current company, and give a reason that looks forward
- Keep answers 60 to 90 seconds, with real examples
- Say numbers with the word "around"
- For salary, do market research, say a range, and ask for the breakup
- Always tell the truth about your current CTC
- Notice period: "within 15 days of the offer". Never say you have resigned or discussed it when you have not
- Give your best case and worst case, and keep every profile showing the same joining time
- Use short sentences, and it is fine to pause
- Look at the camera, and test your setup 15 minutes early
- At the end, always ask two or three questions

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.
> `___` = fill in your own true detail here.

**⭐ Q1. Tell me about yourself.**
Hi, I'm Shivam Sharma, and I'm based in Gurugram. I'm a Java Full Stack Developer with around two and a half years of experience.

Since May 2024, I've been working at Amazin Automation Solution. My main project is PLMS for Adani Cement, which runs in around 30 plants. I work with Java, Spring Boot, Kafka, MySQL and React. I built the bag counter and MRP printing system end to end. I also replaced API polling with WebSockets on our dashboards.

In my free time, I'm building Rendra, an AI app builder, to learn AI. Now I'm looking for a role where I can work on bigger backend systems.
> Note: This short version (about 45 seconds) is for HR. The full version (about 75 seconds) is in `Interview-Scripts.md`, Section 1. Use that one in a technical round.

**⭐ Q2. Walk me through your current role.**
I joined Amazin Automation Solution in May 2024 as a Java Developer. My main project is PLMS for Adani Cement. There's a central server on Azure. It has all the plants' data and the only UI. Every plant also has a local server that drives the hardware.

I work on both the backend and the frontend. On the backend, I build Spring Boot microservices with Kafka and MySQL. On the frontend, I build dashboards in React. We work in Agile sprints with the frontend team.

I also built the internal supplier bidding module of LBMS, a reverse-auction bidding system.

**⭐ Q3. Why are you looking for a change?**
I've learned a lot in my current company, and I'm thankful for it. I worked on a real system that runs in around 30 plants.

Now I want to work on bigger backend systems, with more scale. I want to keep growing as a backend engineer. I feel this is the right time for my next step.

**If they ask more:** If they ask about salary, I say, "Salary matters to everyone. But my main reason is learning and growth."
> Note: Do not say anything bad about the company, and do not give salary as the main reason.

**⭐ Q4. Why do you want to join our company?**
I read about ___ (the company's product or work). I like that you work on ___ (e.g. large-scale backend systems).

This role needs ___ (2 skills from the job description, e.g. Java and Kafka), and I've used them in production. So I think I can contribute quickly. I can also learn a lot here, especially ___.
> Note: Spend 10 minutes before the interview on the company website, the LinkedIn page and the JD. A generic answer like "good company, good culture" does not work.

**⭐ Q5. Why should we hire you?**
I have around two and a half years of hands-on experience with Java, Spring Boot, Kafka, MySQL and React. I've worked on a system that runs in around 30 plants.

I take ownership. For example, I built the bag counter and MRP printing system end to end. I've also solved real problems. I got the real hardware result back to the UI over Kafka, and I moved our dashboards from polling to WebSockets.

I learn fast, and you can see that in my AI project, Rendra. And I can join within 15 days of the offer.

**⭐ Q6. What are your strengths?**
My biggest strength is ownership. When I get a task, I take it from start to finish.

For example, I built the bag counter and MRP printing system end to end. The operator controls it from the central UI. Its backend runs on the plant's local server, which talks to the hardware. I built both sides.

I like to see a feature working end to end, not just my part of the code.

**⭐ Q7. What is your weakness?**
Earlier, when I got stuck on a problem, I spent too long trying to solve it alone before asking for help. Sometimes it slowed me down.

Now I time-box it. I try on my own for ___ (e.g. an hour or two). If I'm still stuck, I ask a senior or a teammate. I also tell them what I've already tried.

This saves time, and I still learn.

**If they ask more:** If they ask for an example, I say, "For example, ___ (a real time when you were stuck and asked for help later)."
> Note: Fill in your own real time-box number.

**⭐ Q8. Tell me about a mistake you made.**
In LBMS, I built the internal bidding module. During testing, we found a bug. My auto-allocation picked the highest bid as the winner. But in a reverse auction, the lowest bid should win.

The cause was simple. My query sorted the bids in descending order. I fixed the sort order. I also added safety checks. Auto-allocation runs only after the bid closes. It doesn't run if a winner already exists. And if there's a tie, it goes to manual assignment.

It was caught in testing, so no user was affected. I learned to test business rules with real examples, not just check that the code runs.

**⭐ Q9. Tell me about a challenging problem you solved.**
In PLMS, I built the bag counter and MRP printing system. The operator sends a command from the central UI. Central and the plant's local server talk through Kafka. The local server sends the command to the hardware.

The UI had to show the real result, whether the hardware actually got the command. But Kafka is asynchronous. After we send a message, we only know that Kafka received it.

So I built a request-reply flow on top of Kafka. For every command, central creates a unique correlation ID and a CompletableFuture. It keeps the future in a map with that ID. The local server sends the command to the hardware, and it sends the result back with the same correlation ID. Central reads the response, finds the future by the ID and completes it. I also added a 10-second timeout. So the user never waits forever, and the map doesn't keep growing.

Now the operator sees the real hardware status, not just "message sent". I learned that async systems need a clear way to match a reply with its request.
> Note: This is STAR (Situation, Task, Action, Result). For cross-questions, see `Interview-Scripts.md`, Sections 6 and 7.

**⭐ Q10. Tell me about a conflict or disagreement with a teammate or your manager.**
In ___ (project), I had a different opinion from ___ (a teammate or my lead) about ___ (e.g. how to design an API).
First, I listened to understand their reason. Then I explained my view with ___ (data, an example, or a quick test). I kept the talk calm and about the work, not about the person.

In the end, we ___ (chose one approach, or combined both). The result was ___. I learned that a calm discussion with facts works better than arguing.
> Note: Fill in one **real** situation here. A small matter is fine (API format, an approach, a deadline). Do not make up a story, because it gets caught in follow-up questions. Never say "I never had a conflict".

**Q11. How do you work under pressure or a tight deadline?**
I stay calm and plan. First, I break the work into small tasks. I do the most important ones first.

If I see that something may be late, I tell my lead early, not on the last day. Then we can decide together what to do. We work in sprints, so the priorities are clear.

For example, ___ (a real deadline that you met on time).

> Note: Fill in a real deadline you met. Without an example, the answer sounds empty.

**Q12. Tell me about your teamwork.**
In PLMS, I work in Agile sprints with the frontend team. I work on both the backend and the frontend, so I often connect both sides. I make sure the API details are clear.

I learned this in LBMS. A field name in the frontend request didn't match the DTO. Because of that, the last-minute extension was silently set to 0. I fixed the mapping. Since then, I always check that important values actually reach the backend.

**⭐ Q13. What is your biggest achievement? / Give an example of ownership.**
My biggest achievement is the bag counter and MRP printing system in PLMS. I built it end to end. The operator controls it from the central React UI. The command goes through Kafka to the plant's local server, and the local server drives the hardware.

I also solved the hardest part, which was getting the real hardware result back to the UI. I did it with a correlation ID, a CompletableFuture and a 10-second timeout.

Another achievement is replacing API polling with WebSockets on our dashboards. It reduced the backend load by around 30%.

**Q14. How do you learn new things?**
I learn by building. I read the documentation, make a small working example, and then use it in a real project.

For example, I wanted to learn AI. So in my free time, I'm building Rendra, an AI app builder like Lovable. Through it, I worked with Java 21, Redis, MongoDB, Docker and React with TypeScript.

I use AI coding assistants to move faster. But I design the architecture myself, and I test every change.

**Q15. How do you handle feedback or criticism?**
I take feedback as a chance to improve. I listen fully first, without defending myself. If something isn't clear, I ask questions.

Then I fix it and remember it for the next time. I don't take it personally, because it's about the work.

For example, ___ (e.g. a code review comment that changed how you write code).
> Note: Fill in a real example.

**⭐ Q16. How would you rate yourself in Java, out of 10?**
I'd say 7 out of 10. I use Java and Spring Boot every day in production. I'm comfortable with Core Java, collections and Java 8 streams.

But Java is very big, and there are areas I'm still improving. For example, JVM tuning and advanced concurrency. So I'd say 7, and I'm working towards 8.
> Note: Say 7. If you say 9 or 10, very tough questions will come. If you say 5 or less, you will look less confident.

**⭐ Q17. Where do you see yourself in five years?**
In five years, I see myself as a senior backend engineer. I want to design systems, not just build features. I also want to help junior developers.

I'd like to grow in areas like distributed systems and the cloud. I'm already learning some of this through PLMS and my own project.

And if I get good work and good learning, I'd like to grow with the same company.

**⭐ Q18. There's a gap between 2022 and 2024. What did you do?**
I finished my BCA in 2022. After that, I ___ (e.g. did the Java Full Stack course at Ducat and built projects).

In that time, I learned ___ (e.g. Java, Spring Boot, SQL and React). In May 2024, I joined Amazin Automation Solution as a Java Developer. I've been working there since, and now I have around two and a half years of experience.

**If they ask more:** If they ask how you kept your skills fresh, I say, "I kept practicing with ___ (e.g. small projects)."
> Note: Fill in only the truth: when the course started and ended, and what you did (projects, job search, or a family reason). Keep it short and do not be nervous. Always end with "I learned, and now I have 2.5 years of experience".

**⭐ Q19. What is your current CTC?**
My current CTC is ___ LPA. The fixed part is ___, and the variable part is ___.

**If they ask more:** If they ask for proof, I say, "Sure, I can share my payslips for verification."
> Note: Say the exact and true numbers. They are checked with payslips.

**⭐ Q20. What is your expected CTC?**
I'm expecting between ___ and ___ LPA. I've checked the market for my experience and skills. I have around two and a half years of experience with Java, Spring Boot, Kafka and React.

But the role and the learning matter to me too. So I'm open to discussion for the right role.

**If they ask more:** If they ask why this number, I say, "It's based on the market for my skills and experience."
> Note: Make your range from market research. A hike of 30 to 50% is normal on a switch. The lower number of the range must also be fine for you.

**Q21. That's above our budget. Can you come down?**
I understand. This role is important to me, so I'm open to discussing it. Could you share the full breakup, with the fixed and variable parts? Then I can understand the offer better.

If we can come closer to ___, I'm happy to move forward.
> Note: `___` is your minimum, the amount below which you will not take the offer.

**⭐ Q22. What is your notice period?**
There is no fixed notice period in my offer letter. So I can join within 15 days after I get the offer.

If you need a specific date, I'm happy to plan around it.
> Note: Say "within 15 days", not "immediately" and not "one week". If your appointment letter or HR portal does mention a notice period, say that number first: "My official notice is ___ days, but I can join within 15 days."

**⭐ Q23. Have you resigned? Have you discussed this with your company?**
Not yet. I'll resign as soon as I receive the offer letter.

Once I resign, I'll share the resignation acceptance email with my last working day.
> Note: Never say "I've already discussed it" or "I've already resigned" if it isn't true. HR often asks for the acceptance email at the offer stage, and a mismatch can cancel the offer.

**⭐ Q24. Why haven't you resigned before applying?**
I'm working on a live project, and I want to leave properly, with a clean handover. Resigning without an offer isn't a practical step.

So my plan is simple. The day I get the offer letter, I'll resign.

**⭐ Q25. How are you sure you'll get released in 15 days?**
There are three reasons. First, there's no fixed notice period in my offer letter. Second, people who left my company recently got an early release. Third, my work is documented, so the handover will be quick.

So 15 days is realistic for me.
> Note: Say "my handover is easy", never "nobody depends on me".

**⭐ Q26. What if your company doesn't release you in 15 days?**
I'll do my best to join in 15 days. If there's any delay, I'll tell you in the first week itself, not at the last moment.

In the worst case, it will be around ___ (e.g. 30) days. I can also adjust my pending leaves against the notice, or discuss a notice buyout if needed.
> Note: This gives HR your best case and your worst case. If you join in 15 days, great. If it takes longer, you still didn't lie.

**⭐ Q27. Can you join immediately, or within a week?**
Not immediately. I'm still working, and I want to do a proper handover.

The earliest I can join is 15 days after the offer. I don't want to promise a date that I can't keep.

**Q28. We need someone who can join in 7 days. Can you do it?**
I understand the need. I'll ask my company for an early release, but I can't promise 7 days today.

What I can commit to is 15 days. If this role can wait for 15 days, I'm very keen to join.
> Note: If they only want 7 days, it's better to lose this one than to promise a date you'll miss. A missed joining date can cancel the offer later.

**Q29. Your profile says you can join in a week. Now you're saying 15 days?**
Yes, I checked my company's release process properly. 15 days is the realistic number, so I'm giving you that.

I'd rather give you a correct date now than change it after the offer.
> Note: Keep your resume, Naukri, LinkedIn, portfolio and emails showing the same joining time, so this question doesn't come up.

**⭐ Q30. When exactly can you join? Give me a date.**
If I get the offer letter by ___ (date), I'll resign the same day. So I can join by ___ (that date plus 15 days).

If my release comes earlier, I'll let you know and join earlier.
> Note: Give a date you're sure of, not your best day. Joining early is always welcome. Joining late breaks trust.

**Q31. What if your company asks you to serve two or three months as per their policy?**
My offer letter doesn't have such a clause, and people have been released early before. So I don't expect it.

But if it happens, I'll request an early release with a full handover. I'll adjust my pending leaves or discuss a buyout, and I'll keep you updated at every step.
> Note: Read Part 1, Section 5, "Offer letter versus HR policy".

**Q32. Is a notice buyout possible? Who will pay for it?**
If my company asks for a buyout, I'll first try to adjust my pending leaves. If a buyout is still needed, I'd like to discuss whether you can support it, because it helps me join sooner.
> Note: A buyout means you pay the salary for the remaining notice days, and the company releases you early. Some new employers pay it, mostly for urgent roles. Ask politely, don't demand.

**⭐ Q33. What if your company gives you a counter-offer?**
I thought about this before I started looking. I'm changing for growth and bigger systems, not only for money.

So if I accept your offer, I'll join. I won't use your offer to bargain with my company.
> Note: HR asks this because many candidates accept an offer and then stay back. Say it clearly, and mean it.

**Q34. Can you share proof of your last working day?**
Yes. Once I resign, I'll share the resignation acceptance email, and it will have my last working day.

**Q35. Will you get a relieving letter and an experience letter?**
Yes. I'll complete a full handover and leave on good terms, so I'll get both.
> Note: Never leave without a relieving letter, because background verification checks it. When you resign, ask for your last working day to be confirmed by email.

**⭐ Q36. What documents can you share for background verification?**
I can share my last three months' payslips, my offer letter and appointment letter, and my bank statement if needed. After my last working day, I'll share my relieving letter and experience letter.

My PF is linked to my UAN, so my employment history can also be checked.
> Note: Say the PF line only if PF is deducted from your salary. Before the call, check that your payslips, Form 16 and PF details match what you tell HR. If a document is missing, say so honestly.

**Q37. Are you okay with a probation period or a service bond?**
A probation period is fine. It's normal, and I'm confident about my work.

For a bond, could you share the details, like the duration and the conditions? Then I can decide properly.
> Note: Read any bond clause before you sign, and ask what happens if you leave early.

**Q38. You're pursuing an MCA. Will it affect your work?**
No. My classes are ___ (e.g. online, on weekends). I've managed them along with my current job without any problem.

Work comes first. The MCA helps me make my fundamentals stronger.
> Note: Fill in your real class schedule.

**Q39. Do you have any other offers?**
Right now, I'm in the process with ___ (e.g. a few companies), but nothing is final yet. This role is my priority because ___.
> Note: Tell the truth. If you have an offer, you can say so. Bluffing with a fake offer can go wrong.

**Q40. Are you okay with working from the office, or relocating?**
Yes, I'm comfortable working from the office. I'm based in Gurugram. ___ (relocation: e.g. "I'm open to relocating for the right role.")
> Note: Be honest about relocation. Do not say yes to something you cannot do.

**Q41. How long will you stay with us?**
I'm looking for a place where I can grow for the long term. In my current company, I've worked for around two and a half years, and I learned a lot.

So I don't change jobs quickly. If I get good work and learning here, I don't see a reason to move.

**Q42. Explain your project to a non-technical person.**
PLMS manages the movement of trucks inside a cement plant, from entry to exit. The software talks to the plant's machines, like the bag counter and the printer that prints on the bags.

So a lot of manual work is now automatic. And managers can see what's happening in their plants live on dashboards.

**Q43. Are you comfortable with late hours or night deployments?**
Yes, when it's needed. In my current company, we do deployments at night, so the plants aren't affected. So I understand that sometimes the work needs it.
> Note: If you take part in night deployments yourself, also say, "I've been part of them." If you don't, don't say it.

**Q44. Why backend, and why Java?**
I like backend work because that's where the real logic is. The data, the performance, and how systems talk to each other.

Java is stable, and big companies use it. It also has a great ecosystem with Spring Boot. I also know React, so I understand the full flow. But my main interest is the backend.

**⭐ Q45. Do you have any questions for us?**
Yes, thank you. Could you tell me what a typical day looks like in this role? And what tech stack does the team use? Also, what are the next steps in the process?
> Note: Ask at least 2 questions. Never say "no questions".
