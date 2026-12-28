// Privacy page, linked from the footer and the sign-up form.
(() => {
  const part = (title, body) => `<h2 class="text-lg font-bold text-navy-900 pt-3">${title}</h2>${body}`;
  const list = items => `<ul class="list-disc pl-5 space-y-1">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  const old = renderPublicView;
  renderPublicView = () => state.view !== 'privacy' ? old() : `<section class="max-w-2xl mx-auto px-4 py-12"><div class="bg-white rounded-2xl p-6 border space-y-3">
    <h1 class="font-serif text-2xl font-bold text-navy-900">Privacy at TCRA Book Club</h1>
    <p>TCRA Book Club is an initiative of The Creatives and Readers Academy. This page explains what happens to your information.</p>
    ${part('What we collect', list(['Your name and email, and the password you use to sign in', 'Your reading activity, reflections, book suggestions and votes', 'Your reminder time, time zone and notification details, if you turn reminders on']))}
    ${part('Why we collect it', '<p>To run your account, support your reading, manage club activities and send the reminders you ask for.</p>')}
    ${part('Who can see it', list(['Administrators can see your name and email, and manage the club’s content.', 'Public reflections can be seen by others. Private ones are hidden from other members on the site.', 'Your name may appear beside a book you suggest.']))}
    ${part('Other services', '<p>We use Supabase to store account information and Render to host the site. If you contact us through WhatsApp or add a reminder to Google Calendar, those services handle what you send them.</p>')}
    ${part('Your choices', '<p>You can turn reminders off. To see, correct or delete your information, message us on WhatsApp at <a class="underline" href="https://wa.me/2348062120621">+234 806 212 0621</a>. If your account is deleted, your book suggestions may remain under “Former member”.</p>')}
  </div></section>`;
})();
