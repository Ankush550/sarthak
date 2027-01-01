// "Thought of the day" on the home page: one small picture card in Hindi and English, a new one every day (India time).
// Our own lines and common sayings, so no name stands under them. Add a line to Q at any time: [Hindi, English].
(function () {
  var Q = [
    ['आज का एक घंटा, कल की बड़ी जीत है।', 'One hour today is a big win tomorrow.'],
    ['धीरे चलो, पर रुको मत।', 'Go slow, but do not stop.'],
    ['हर गलत सवाल एक नई सीख है।', 'Every wrong answer teaches something new.'],
    ['तैयारी रोज़ की हो, तो परीक्षा आसान लगती है।', 'When you prepare daily, the exam feels easy.'],
    ['सपना बड़ा रखो, शुरुआत छोटी करो।', 'Dream big, start small.'],
    ['जो आज कठिन है, वही कल आसान होगा।', 'What is hard today will be easy tomorrow.'],
    ['मेहनत चुप रहती है, नतीजा बोलता है।', 'Hard work stays quiet. The result speaks.'],
    ['एक बार और कोशिश करो।', 'Try one more time.'],
    ['दूसरों से नहीं, कल के खुद से आगे निकलो।', 'Do not race others. Beat who you were yesterday.'],
    ['किताब खोलना ही आधी जीत है।', 'Opening the book is half the battle.'],
    ['असफलता रास्ता है, मंज़िल नहीं।', 'Failure is a road, not the end of it.'],
    ['समय सबके पास बराबर है, फर्क उपयोग का है।', 'We all get the same time. How we use it is the difference.'],
    ['भरोसा रखो, तुम्हारी बारी भी आएगी।', 'Keep faith. Your turn will come.'],
    ['छोटे कदम भी लंबा रास्ता तय करते हैं।', 'Small steps also cover a long road.'],
    ['बहाना छोड़ो, किताब पकड़ो।', 'Drop the excuse, pick up the book.'],
    ['आज पढ़ा हुआ कभी बेकार नहीं जाता।', 'What you learn today is never wasted.'],
    ['थक जाओ तो आराम करो, हार मत मानो।', 'If you are tired, rest. Do not give up.'],
    ['नियम से पढ़ने वाला ही आगे बढ़ता है।', 'Regular study takes you forward.'],
    ['डर को तैयारी से हराओ।', 'Beat fear with preparation.'],
    ['तुम जितना सोचते हो, उससे ज़्यादा कर सकते हो।', 'You can do more than you think.'],
    ['हर सुबह एक नया मौका है।', 'Every morning is a new chance.'],
    ['जीत की शुरुआत मन से होती है।', 'Winning begins in the mind.'],
    ['कम पढ़ो, पर ध्यान से पढ़ो।', 'Read less if you must, but read with care.'],
    ['जो दोहराता है, वही याद रखता है।', 'Those who revise are those who remember.'],
    ['मुश्किल सवाल से भागो मत, उसके साथ बैठो।', 'Do not run from a hard question. Sit with it.'],
    ['लगन हो तो रास्ता मिल ही जाता है।', 'Where there is effort, there is a way.'],
    ['आज का पसीना, कल की मुस्कान।', 'Sweat today, smile tomorrow.'],
    ['तुम्हारी मेहनत किसी को दिखे या न दिखे, काम आएगी।', 'Seen or unseen, your hard work will count.'],
    ['लक्ष्य एक रखो, कोशिश हज़ार करो।', 'Keep one goal and make a thousand tries.'],
    ['शिकायत से नहीं, अभ्यास से अंक बढ़ते हैं।', 'Marks grow with practice, not with complaints.'],
    ['बीज भी पेड़ बनने में समय लेता है।', 'Even a seed needs time to become a tree.'],
    ['खुद से किया वादा सबसे पहले निभाओ।', 'First keep the promise you made to yourself.'],
    ['आज शुरू करो, सही समय अपने आप आएगा।', 'Start today. The right time will follow.'],
    ['एक फॉर्म छूटा तो क्या, अगला तुम्हारा है।', 'Missed one form? The next one is yours.'],
    ['धैर्य भी एक तैयारी है।', 'Patience is also preparation.'],
    ['घर वालों की उम्मीद को ताकत बनाओ, बोझ नहीं।', 'Let the hopes of your family be strength, not weight.'],
    ['जहाँ हो, वहीं से शुरू करो।', 'Start from where you are.'],
    ['एक अच्छी आदत पूरी ज़िंदगी बदल सकती है।', 'One good habit can change a whole life.'],
    ['सवाल पूछने में शर्म कैसी?', 'Never feel shy to ask a question.'],
    ['परिणाम तुम्हारे हाथ में नहीं, प्रयास है।', 'The result is not in your hands. The effort is.'],
    ['पहाड़ भी एक-एक कदम से चढ़ा जाता है।', 'Even a mountain is climbed one step at a time.'],
    ['मोबाइल थोड़ा दूर, मंज़िल थोड़ी पास।', 'Phone a little away, goal a little closer.'],
    ['गिरना बुरा नहीं, गिरकर बैठ जाना बुरा है।', 'Falling is not bad. Staying down is.'],
    ['आज की तैयारी, कल का भरोसा।', 'Prepare today, trust yourself tomorrow.'],
    ['जो समय बचाता है, वह अंक बचाता है।', 'Save time and you save marks.'],
    ['खुद पर भरोसा पहली योग्यता है।', 'Belief in yourself is the first qualification.'],
    ['अंधेरा कितना भी हो, एक दीया काफी है।', 'However dark it is, one lamp is enough.'],
    ['कल की चिंता छोड़ो, आज का पाठ पूरा करो।', 'Leave the worry of tomorrow. Finish the lesson of today.'],
    ['मेहनत का कोई छोटा रास्ता नहीं।', 'Hard work has no short cut.'],
    ['तुलना छोड़ो, तैयारी जोड़ो।', 'Less comparing, more preparing.'],
    ['नींद पूरी, पढ़ाई पूरी।', 'Good sleep makes good study.'],
    ['बूँद-बूँद से ही घड़ा भरता है।', 'Drop by drop the pot is filled.'],
    ['आज का आलस, कल का पछतावा।', 'Lazy today, sorry tomorrow.'],
    ['ठान लो, तो आधा काम हो गया।', 'Once you decide, half the work is done.'],
    ['रोज़ थोड़ा, पर रोज़।', 'A little every day, but every day.'],
    ['जीतने वाले भी कभी हारे थे।', 'Those who win have also lost before.'],
    ['अपनी गति से चलो, पर दिशा सही रखो।', 'Go at your own speed, but in the right direction.'],
    ['जो लिखकर पढ़ता है, वह देर तक याद रखता है।', 'Write while you read, and you remember longer.'],
    ['एक मॉक टेस्ट, सौ बातें सिखाता है।', 'One mock test teaches a hundred things.'],
    ['अपनी गलती से सीखना ही असली समझ है।', 'To learn from your own mistake is real wisdom.'],
    ['उम्मीद मत छोड़ो, सूरज रोज़ उगता है।', 'Do not lose hope. The sun rises every day.'],
    ['समझकर पढ़ो, रटकर नहीं।', 'Understand it, do not just memorise it.'],
    ['मंज़िल दूर है, तो चलना जल्दी शुरू करो।', 'If the goal is far, start walking early.'],
    ['कोशिश करने वाला कभी खाली हाथ नहीं लौटता।', 'Those who try never return with empty hands.'],
    ['आज खुद को थोड़ा बेहतर बनाओ।', 'Make yourself a little better today.'],
    ['शांत मन सबसे तेज़ सोचता है।', 'A calm mind thinks the fastest.'],
    ['बड़ी जीत छोटी आदतों से बनती है।', 'Big wins are made of small habits.'],
    ['ना सुनकर रुको मत, हाँ तक चलते रहो।', 'Do not stop at a no. Keep going until the yes.'],
    ['कठिन दिन भी गुज़र जाते हैं, हिम्मत रखो।', 'Hard days pass too. Be brave.'],
    ['जो अपने समय की कद्र करता है, समय उसकी करता है।', 'Respect your time and it will respect you.'],
    ['नई शुरुआत के लिए सोमवार ज़रूरी नहीं।', 'You do not need a Monday to begin again.'],
    ['जितना अभ्यास, उतना आत्मविश्वास।', 'More practice, more confidence.'],
    ['मदद माँगना कमज़ोरी नहीं, समझदारी है।', 'Asking for help is not weak. It is wise.'],
    ['तुम्हारी कहानी अभी बाकी है।', 'Your story is not over yet.'],
    ['आसान विषय रोज़, कठिन विषय सुबह।', 'Easy topics every day, hard topics in the morning.'],
    ['हवा तेज़ हो तो पतंग और ऊपर जाती है।', 'In a strong wind the kite flies higher.'],
    ['लोग क्या कहेंगे, यह प्रश्नपत्र में नहीं आता।', 'What people say is not in the question paper.'],
    ['आज एक पन्ना, कल पूरी किताब।', 'One page today, the whole book one day.'],
    ['ईमानदारी से की गई मेहनत सबसे सुरक्षित रास्ता है।', 'Honest work is the safest road.'],
    ['रास्ता बदल सकते हो, इरादा नहीं।', 'You may change the road, not the will.'],
    ['जो मिला है, उसका धन्यवाद। जो चाहिए, उसकी तैयारी।', 'Be thankful for what you have. Prepare for what you want.'],
    ['हर दिन परीक्षा है, हर दिन मौका भी।', 'Every day is a test, and a chance too.'],
    ['मन न लगे, तो बस पाँच मिनट से शुरू करो।', 'No mood to study? Start with only five minutes.'],
    ['जड़ मज़बूत हो, तो पेड़ नहीं गिरता।', 'With strong roots the tree does not fall. Learn the basics.'],
    ['भीड़ मत देखो, अपनी सीट देखो।', 'Do not look at the crowd. Look at your own seat.'],
    ['तुम्हारा आज, तुम्हारे कल का बीज है।', 'Your today is the seed of your tomorrow.'],
    ['सीखते रहो, उम्र बीच में नहीं आती।', 'Keep learning. Age does not stand in the way.'],
    ['पूरी कोशिश के बाद पछतावा नहीं रहता।', 'After your best effort there is nothing to regret.'],
    ['अच्छे दिन तैयारी करने वालों को ढूँढ लेते हैं।', 'Good days find those who are prepared.'],
    ['मुस्कुराओ, तुम कल से एक कदम आगे हो।', 'Smile. You are one step ahead of yesterday.']
  ];
  // [sky, drawing] in a 320 x 200 box
  var P = [
    ['#ffe0a6', '<circle cx="160" cy="118" r="44" fill="#f2912b"/><g stroke="#f2912b" stroke-width="7" stroke-linecap="round"><path d="M160 56V36M116 74L102 60M204 74L218 60M98 118H78M222 118H242"/></g><path d="M0 200V150L62 96L112 142L176 84L246 148L282 118L320 150V200Z" fill="#3f9a8f"/><path d="M0 200V176Q90 140 170 172T320 166V200Z" fill="#17685f"/>'],
    ['#cdeeea', '<path d="M0 200L120 62L176 126L212 88L320 200Z" fill="#3f9a8f"/><path d="M120 62L92 94L112 104L124 92L142 104L150 97Z" fill="#fff"/><path d="M120 62V18" stroke="#1c2b30" stroke-width="5"/><path d="M122 18L166 31L122 45Z" fill="#d6452b"/><path d="M26 200L66 168L84 152L104 128L112 96" fill="none" stroke="#fff3d1" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/><path d="M0 200V184Q120 160 320 188V200Z" fill="#17685f"/>'],
    ['#dcdcf7', '<path d="M160 78Q118 54 62 70V158Q118 142 160 166Q202 142 258 158V70Q202 54 160 78Z" fill="#fff"/><path d="M160 78V166" stroke="#9aa3d8" stroke-width="4"/><path d="M82 92Q116 84 142 96M82 112Q116 104 142 116M82 132Q116 124 142 136M238 92Q204 84 178 96M238 112Q204 104 178 116M238 132Q204 124 178 136" stroke="#7a86cf" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M160 14l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#f2b84b"/><path d="M0 176H320V200H0Z" fill="#8b8fd0"/>'],
    ['#d8f0d2', '<path d="M160 168V86" stroke="#2f8f5b" stroke-width="9" stroke-linecap="round"/><path d="M160 112Q112 108 100 62Q152 60 160 112Z" fill="#3fae6d"/><path d="M160 96Q204 92 218 44Q166 46 160 96Z" fill="#2f9a5f"/><path d="M104 168Q160 134 216 168Z" fill="#8a5a33"/><circle cx="268" cy="44" r="22" fill="#f2b84b"/><path d="M0 166H320V200H0Z" fill="#a86f3f"/>'],
    ['#cfe3fb', '<path d="M40 176V148H92V120H144V92H196V64H250V176Z" fill="#1f5fa8"/><path d="M40 148H92V120H144V92H196V64H250" fill="none" stroke="#fff" stroke-width="5"/><path d="M252 14l8 17 18 2-13 13 3 18-16-9-16 9 3-18-13-13 18-2z" fill="#f2b84b"/><circle cx="116" cy="76" r="11" fill="#8a5434"/><path d="M104 118V100Q104 90 116 90T128 100V118Z" fill="#d6452b"/><path d="M0 176H320V200H0Z" fill="#f2b84b"/>'],
    ['#2b2f63', '<g fill="#fff"><circle cx="40" cy="34" r="2.5"/><circle cx="92" cy="60" r="2"/><circle cx="256" cy="30" r="2.5"/><circle cx="288" cy="76" r="2"/><circle cx="210" cy="52" r="2"/></g><circle cx="160" cy="92" r="62" fill="#ffd25e" opacity=".22"/><path d="M160 44Q188 86 160 122Q132 86 160 44Z" fill="#ffb02e"/><path d="M160 72Q173 96 160 118Q147 96 160 72Z" fill="#fff3c4"/><path d="M90 120Q160 142 230 120Q216 172 160 174Q104 172 90 120Z" fill="#c8502a"/><path d="M0 172H320V200H0Z" fill="#17685f"/>']
  ];
  var box = document.getElementById('dayQuote');
  if (!box) return;
  function show() {
    var n = Math.floor((Date.now() + 198e5) / 864e5), q = Q[n % Q.length], p = P[n % P.length];
    if (box.getAttribute('data-n') === String(n)) return;
    box.setAttribute('data-n', n);
    box.innerHTML = '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="background:' + p[0] + '">' + p[1] + '</svg>' +
      '<div><h2>Thought of the day</h2><p class="hi" lang="hi">' + q[0] + '</p><p class="en" lang="en">' + q[1] + '</p>' +
      '<a target="_blank" rel="nofollow noopener" href="https://wa.me/?text=' + encodeURIComponent(q[0] + '\n' + q[1] + '\n\nhttps://sarthakyojana.in') + '">Share on WhatsApp</a></div>';
  }
  show();
  // a page that stays open over midnight also gets the new one
  document.addEventListener('visibilitychange', function () { if (!document.hidden) show(); });
})();
