#!/usr/bin/env python3
"""Builds the static preview site. Run: python3 build.py <output_dir>"""
import sys, os, json

OUT = sys.argv[1]
B = "https://irp.cdn-website.com/5c6ea087/dms3rep/multi/opt/"
TEL = "tel:+12396335844"
PHONE = "(239)&nbsp;633-5844"
ADDR = "6230 Mellow Drive, North Fort Myers, FL&nbsp;33917"
GREV = "https://www.google.com/maps/place/?q=place_id:ChIJ8e_hNT1o24gRtezgRv8Y2DM"
EMAIL = "russellwgraham@aol.com"  # where the forms send; site.js reads it from the form
MAPS = "https://www.google.com/maps/search/?api=1&amp;query=6230+Mellow+Drive%2C+North+Fort+Myers%2C+FL+33917"
FB = "https://facebook.com/swflk9services/"

NAV = [("training.html", "Training"), ("boarding.html", "Boarding"),
       ("german-shepherds.html", "German shepherds"), ("protection.html", "Protection"),
       ("about.html", "About")]


def page(fname, title, desc, body, extra_head="", cta=("contact.html", "Book an evaluation")):
    """cta: second button of the phone call bar, matched to what the page offers. None = call only."""
    nav = "".join(
        '<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if h == fname else "", t) for h, t in NAV)
    bar = '<a href="%s">%s</a>' % cta if cta else ""
    html = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<!-- Design preview: keep out of search engines until the owner approves and it replaces the live site. -->
<meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
<script>document.documentElement.className = "js";</script>
%(extra)s
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="head"><div class="wrap">
  <a class="brand" href="index.html">%(em_h)s<span>Southwest Florida <i>K9 Services</i></span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="nav" id="nav" aria-label="Main">%(nav)s<a class="tel" href="%(tel)s">%(phone)s</a><a class="box" href="contact.html"%(boxcur)s>Book an evaluation</a></nav>
</div></header>
<main id="main">
%(body)s
</main>
<footer class="foot"><div class="wrap">
  <div>
    <a class="brand" href="index.html">%(em_f)s<span>Southwest Florida <i>K9 Services</i><small>Rusty &amp; Dee Graham</small></span></a>
    <p>Dog training, boarding, German shepherds and protection work, run by a retired police K9 instructor and a certified vet tech. Helping dogs and their owners since 2004.</p>
  </div>
  <div><h2>Visit</h2><ul><li>6230 Mellow Drive</li><li>North Fort Myers, FL&nbsp;33917</li><li>Every day, 6am to 6pm</li></ul></div>
  <div><h2>Contact</h2><ul><li><a href="%(tel)s">%(phone)s</a></li><li><a href="contact.html">Book an evaluation</a></li><li><a href="%(fb)s">Facebook</a></li><li><a href="%(grev)s">Reviews on Google</a></li></ul></div>
  <div><h2>Services</h2><ul><li><a href="training.html">Training</a></li><li><a href="boarding.html">Boarding</a></li><li><a href="german-shepherds.html">German shepherds</a></li><li><a href="protection.html">Protection</a></li></ul></div>
  <p class="fine">&copy; 2026 Southwest Florida K9 Services</p>
</div></footer>
<div class="callbar"><a href="%(tel)s">%(call)s</a>%(bar)s</div>
<script src="site.js"></script>
</body>
</html>
""" % dict(title=title, desc=desc, extra=extra_head, tel=TEL, phone=PHONE, nav=nav,
           body=body, bar=bar, call='Call' if cta else 'Call ' + PHONE,
           boxcur=' aria-current="page"' if fname == 'contact.html' else '', fb=FB, grev=GREV, em_h=emblem(48, 'h', True), em_f=emblem(64, 'f', True))
    with open(os.path.join(OUT, fname), "w") as f:
        f.write(html)


def emblem(size, uid, decorative=False):
    """K9-unit style patch: the brand mark. Decorative where the name is written beside it."""
    label = 'aria-hidden="true" focusable="false"' if decorative else 'role="img" aria-label="Southwest Florida K9 Services patch, established 2004"'
    return ("""<svg width="%(s)d" height="%(s)d" viewBox="0 0 200 200" %(l)s>
<circle cx="100" cy="100" r="98" fill="#1D4E9E"/><circle cx="100" cy="100" r="91" fill="none" stroke="#E0B450" stroke-width="3"/>
<circle cx="100" cy="100" r="58" fill="#FBF8F2"/><circle cx="100" cy="100" r="58" fill="none" stroke="#E0B450" stroke-width="3"/>
<path id="%(u)sa" d="M 26 100 A 74 74 0 0 1 174 100" fill="none"/><path id="%(u)sb" d="M 20 100 A 80 80 0 0 0 180 100" fill="none"/>
<text font-family="'Instrument Sans','Helvetica Neue',Arial,sans-serif" font-weight="600" font-size="16" letter-spacing="1.6" fill="#fff" text-anchor="middle"><textPath href="#%(u)sa" startOffset="50%%">SOUTHWEST FLORIDA</textPath></text>
<text font-family="'Instrument Sans','Helvetica Neue',Arial,sans-serif" font-weight="600" font-size="14.5" letter-spacing="1.9" fill="#F3E2B3" text-anchor="middle"><textPath href="#%(u)sb" startOffset="50%%">NORTH FORT MYERS</textPath></text>
<text x="100" y="112" font-family="'Bricolage Grotesque','Helvetica Neue',Arial,sans-serif" font-weight="800" font-size="50" fill="#14213A" text-anchor="middle">K9</text>
<text x="100" y="134" font-family="'Instrument Sans','Helvetica Neue',Arial,sans-serif" font-weight="600" font-size="12.5" letter-spacing="2.5" fill="#2E6A3C" text-anchor="middle">EST. 2004</text>
<path d="M100 51l3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1z" fill="#E0B450"/>
</svg>""" % dict(s=size, u=uid, l=label))


def coin(size):
    """The patch as a solid 3D medal: stacked discs give it a real edge. site.js turns it."""
    edge = "".join('<i style="transform:translateZ(%dpx)"></i>' % -z for z in range(1, 10))
    return ('<div class="coin" style="width:%dpx;height:%dpx"><div class="coin-in">%s<div class="face">%s</div><div class="face back">%s</div></div></div>'
            % (size, size, edge, emblem(size, 'p'), emblem(size, 'q', True)))


def img(name, alt, cls="photo", eager=False):
    # small copies scroll smoothly; if the host has no such size, fall back to the full one
    small = name.replace("-1920w", "-1152w" if cls == "photo" else "-696w")
    return ('<img class="%s" src="%s%s" alt="%s" decoding="async"%s onerror="this.onerror=null;this.src=\'%s%s\'">'
            % (cls, B, small, alt, "" if eager else ' loading="lazy"', B, name))


def phead(h1, sub, image, alt):
    return """<section class="phead"><div class="wrap">
  <div><h1>%s</h1><p>%s</p></div>
  <figure><img src="%s%s" alt="%s" fetchpriority="high"></figure>
</div></section>""" % (h1, sub, B, image, alt)


def figure(name, alt):
    """A framed photo under a section heading, so the left column is never empty."""
    return '<figure class="side">%s</figure>' % img(name, alt)


P_BALL = ("home-header-1920w.jpg", "Close-up of a German shepherd holding a ball")
P_HEEL = ("beau7-97406a82-1920w.JPG", "A handler heeling a Rottweiler")
P_CLASS = ("beau1-0dd402fb-1920w.JPG", "A group class heeling past cones")
P_POINTER = ("DSC05511-1920w.JPG", "A German shorthaired pointer in a harness")
P_YOUNG = ("gallery%2Bheader-1920w.jpg", "A trainer bending down to a young German shepherd under the pavilion")


def form(kind):
    """kind: eval | board | litter"""
    if kind == "board":
        fields = """
  <div><label for="b-in">Drop-off date</label><input id="b-in" name="Drop-off date" type="date" required></div>
  <div><label for="b-out">Pick-up date</label><input id="b-out" name="Pick-up date" type="date" required></div>
  <div class="full"><label for="b-dog">Your dog</label><textarea id="b-dog" name="Dog" maxlength="900" placeholder="Breed, age, anything we should know"></textarea></div>"""
        btn, done, subj = "Ask about these dates", "we will check the kennel for those dates.", "Boarding dates"
    elif kind == "litter":
        fields = """
  <div class="full"><label for="l-home">Your home and plans for the dog</label><textarea id="l-home" name="Home and plans" maxlength="900" placeholder="Family companion, sport, protection, other dogs at home"></textarea></div>"""
        btn, done, subj = "Join the litter list", "we will add you to the litter list.", "Litter list"
    else:
        fields = """
  <div><label for="e-dog">Dog's breed and age</label><input id="e-dog" name="Dog" maxlength="120" type="text"></div>
  <div><label for="e-day">Best day to come in</label><input id="e-day" name="Best day" maxlength="120" type="text" placeholder="Saturday morning"></div>
  <div class="full"><label for="e-what">What's going on?</label><textarea id="e-what" name="What is going on" maxlength="900" placeholder="Pulling on the leash, barking at other dogs, new puppy"></textarea></div>"""
        btn, done, subj = "Request an evaluation", "we will set a time for you and your dog to come in.", "Evaluation request"
    return """<form class="f" data-subject="%(subj)s from the website" action="mailto:%(email)s?subject=%(subjq)s" method="post" enctype="text/plain">
  <p class="full need">%(need)s</p>
  <div><label for="%(k)s-name">Your name</label><input id="%(k)s-name" name="Name" type="text" autocomplete="name" maxlength="80" pattern=".*\\S.*" title="Please enter your name" required></div>
  <div><label for="%(k)s-phone">Phone</label><input id="%(k)s-phone" name="Phone" type="tel" autocomplete="tel" maxlength="40" pattern="(?:\\D*\\d){7,}\\D*" title="Please enter a phone number we can call" required></div>%(fields)s
  <div class="full"><button class="btn" type="submit">%(btn)s</button></div>
  <p class="fmsg" tabindex="-1" hidden>Not sent yet. Your email app should have opened with your request filled in: press send there. If it did not open, call %(phone)s and %(done)s</p>
</form>""" % dict(k=kind, fields=fields, btn=btn, done=done, phone=PHONE, subj=subj, email=EMAIL,
                      need="We only need your name, phone and dates. The rest helps." if kind == "board"
                      else "We only need your name and phone. The rest helps.",
                      subjq=(subj + " from the website").replace(" ", "%20"))


CLOSE = """<section class="sec dark" id="book"><div class="wrap split">
  <div>
    <h2>Start with an evaluation.</h2>
    <p class="lede" style="margin-top:20px">You and your dog sit down with us. We talk through what you want, what is going wrong, and how your dog learns. Then we tell you which class or program fits.</p>
    <p>Prefer the phone? Call <a href="%s">%s</a>, any day between 6am and 6pm.</p>
    <img class="closer" src="img/dog-paw.webp" width="900" height="900" alt="" loading="lazy">
  </div>
  %s
</div></section>""" % (TEL, PHONE, form("eval"))

# ---------------------------------------------------------------- HOME
schema = {
    "@context": "https://schema.org", "@type": "LocalBusiness",
    "name": "Southwest Florida K9 Services",
    "description": "Dog training, boarding, German shepherd breeding and protection training in North Fort Myers, Florida.",
    "telephone": "+1-239-633-5844",
    "address": {"@type": "PostalAddress", "streetAddress": "6230 Mellow Drive",
                "addressLocality": "North Fort Myers", "addressRegion": "FL", "postalCode": "33917",
                "addressCountry": "US"},
    "openingHours": "Mo-Su 06:00-18:00",
    "foundingDate": "2004",
    "sameAs": [FB],
}
home = """
<section class="pw pw-top"><div class="wrap">
  <div class="stage">
    <div class="stage-copy">
      <p class="pw-pre">Doesn't listen. Pulls on the leash. Reacts to other dogs or people. Jumps on visitors.</p>
      <h1>Police K9 standards for your family dog.</h1>
      <p class="pw-sub">Training, boarding and German shepherds in North Fort Myers. Run by Rusty and Dee Graham since 2004.</p>
      <div class="acts"><a class="btn btn-gold" href="contact.html">Book an evaluation</a><a class="tlink" href="%(tel)s">or call %(phone)s</a></div>
    </div>
    <div class="k9">
      <div class="k9-view"><div class="sun"></div><img class="k9-still" src="img/dog-sit.webp" width="900" height="900" alt="A small 3D German shepherd sitting, wearing a blue collar" fetchpriority="high"><canvas class="k9-canvas" aria-hidden="true"></canvas><span class="woof" aria-hidden="true">Woof!</span></div>
      <div class="k9-cmds" role="group" aria-label="Give the dog a command"><button type="button" data-k9="sit" aria-pressed="true">Sit</button><button type="button" data-k9="down" aria-pressed="false">Down</button><button type="button" data-k9="stand" aria-pressed="false">Stand</button><button type="button" data-k9="paw" aria-pressed="false">Paw</button><button type="button" data-k9="speak" aria-pressed="false">Speak</button></div>
      <p class="k9-say" aria-live="polite">Go on, give a command.</p>
    </div>
  </div>
  <div class="bento under">
    <div class="t s4 t-green pw-stat"><p class="num">4.5</p><p>stars on Google, from 87 reviews</p></div>
    <div class="t s4 t-ink pw-stat"><p class="num">18</p><p>years in law enforcement, including the K9 unit. Rusty is an instructor and evaluator for FDLE, USPCA and NPCA.</p></div>
    <figure class="t s4 pw-photo"><img src="%(B)shome-1-1920w.jpg" alt="A German shepherd giving its paw to a trainer on the grass">%(coin)s</figure>
  </div>
</div></section>

<section class="pw"><div class="wrap">
  <h2>What do you need help with?</h2>
  <div class="bento pw-gap">
    <a class="t s3 t-card pw-svc tilt" href="training.html">%(i_tr)s<h3>Training</h3><p class="ben">A dog that listens, at home and out in public.</p><p>Puppies, basic manners and reactive dogs. Four ways to train, all starting with an evaluation.</p><span class="go">See training</span></a>
    <a class="t s3 t-card pw-svc tilt" href="boarding.html">%(i_bo)s<h3>Boarding</h3><p class="ben">Go away without worrying. The owners live on site.</p><p>$23 a night. Climate-controlled kennel, an outdoor exercise area, and a certified vet tech on staff.</p><span class="go">See boarding</span></a>
    <a class="t s3 t-card pw-svc tilt" href="german-shepherds.html">%(i_br)s<h3>German shepherds</h3><p class="ben">A puppy that has already started learning.</p><p>From our imported German breeding pair, begun on house, leash and basic manners before going home.</p><span class="go">See our shepherds</span></a>
    <a class="t s3 t-card pw-svc tilt" href="protection.html">%(i_pr)s<h3>Protection</h3><p class="ben">A family dog first. A protector on command.</p><p>Built on obedience, for dogs with the right temperament. We will tell you honestly if yours is suited.</p><span class="go">See protection</span></a>
  </div>
</div></section>

<section class="pw pw-band"><div class="wrap">
  <div class="pw-head"><h2>Pick how you want to train.</h2><p>Every dog starts with an evaluation. Then you choose the way that fits your dog and your week. You can mix them, and move from one to another as your dog improves.</p></div>
  <div class="bento pw-gap">
    <div class="t s6 t-card pw-opt"><div class="scene sc-class" aria-hidden="true"><img src="img/class-a.webp" alt="" loading="lazy" width="640" height="640"><img src="img/class-b.webp" alt="" loading="lazy" width="640" height="640"><img src="img/class-c.webp" alt="" loading="lazy" width="640" height="640"></div><span class="tag">Group classes</span><h3>Learn with your dog, around other dogs.</h3><p>You handle your own dog while a trainer coaches you. Basic, intermediate and advanced classes at our facility, and pack walks in public once your dog is ready.</p><ul><li>You learn the handling yourself</li><li>Built-in practice around dogs and people</li><li>A clear path from basic to advanced</li></ul></div>
    <div class="t s6 t-card pw-opt"><div class="scene sc-one" aria-hidden="true"><i class="disc"></i><img src="img/dog-paw.webp" alt="" loading="lazy" width="900" height="900"></div><span class="tag">Private lessons</span><h3>One trainer, your dog, one problem at a time.</h3><p>One-on-one at our facility, in your home, or out in public where the problem actually happens.</p><ul><li>Full attention on your dog</li><li>We come to where the trouble is</li><li>A fit for reactive dogs and specific problems</li></ul></div>
    <div class="t s6 t-card pw-opt"><div class="scene sc-day" aria-hidden="true"><i class="arc"></i><i class="orb"></i><img src="img/day.webp" alt="" loading="lazy" width="640" height="640"></div><span class="tag">Day training</span><h3>Your dog trains while you are at work.</h3><p>Drop your dog off in the morning and pick up by 6pm. A trainer works with your dog during the day.</p><ul><li>No evenings given up to classes</li><li>Your dog still sleeps at home</li><li>Open every day of the week</li></ul></div>
    <div class="t s6 t-card pw-opt"><div class="scene sc-night" aria-hidden="true"><i class="star a"></i><i class="star b"></i><i class="star c"></i><i class="star d"></i><i class="moon"></i><i class="bed"></i><img src="img/night.webp" alt="" loading="lazy" width="640" height="640"></div><span class="tag">Board and train</span><h3>Go away, and come home to a trained dog.</h3><p>Your dog stays with us and gets private training every day. Then we teach you how to carry it on.</p><ul><li>$100 a day, boarding included</li><li>Private training daily</li><li>Turns a trip away into progress</li></ul></div>
  </div>
  <p class="pw-foot"><a class="btn" href="training.html">See everything we teach</a></p>
</div></section>

<section class="pw"><div class="wrap">
  <h2>How it starts</h2>
  <svg class="leash" viewBox="0 0 1100 150" aria-hidden="true" focusable="false"><path class="lead" pathLength="1" d="M14 96 C 60 10 170 10 168 78 S 60 140 70 66 S 220 -6 262 64 S 176 146 150 84 S 300 10 352 92 C 384 142 452 128 470 88 S 560 56 610 88 S 700 116 760 92 S 860 78 1040 82"/><g class="clip"><circle cx="1062" cy="82" r="17"/><path d="M1040 82h6"/></g></svg>
  <ol class="bento pw-gap pw-steps">
    <li class="t s4 t-card"><h3>Come in for an evaluation</h3><p>You, your dog and one of us. We ask what you want from the dog, what is going wrong, and watch how the dog learns.</p></li>
    <li class="t s4 t-card"><h3>Pick how you want to train</h3><p>Group class, private lessons, day training, or board and train. Learn alongside your dog, or have us start the dog first.</p></li>
    <li class="t s4 t-card"><h3>Train, then keep going</h3><p>Start with basic skills and move up through intermediate and advanced classes, AKC titles, tracking or protection if it suits your dog.</p></li>
  </ol>
</div></section>

<section class="pw pw-band"><div class="wrap">
  <h2>What you get here</h2>
  <div class="bento pw-gap">
    <div class="t s5 t-gold pw-price"><h3>Prices you can see</h3><p class="row"><b>$23</b> a night for boarding</p><p class="row"><b>$100</b> a day for board and train</p><p>Classes and lessons are quoted at your evaluation.</p></div>
    <div class="t s7 t-ink pw-ben big"><h3>A head trainer who trained and judged police dogs</h3><p>Rusty spent 18 years in law enforcement and is a K9 instructor and evaluator for FDLE, USPCA and NPCA.</p></div>
    <div class="t s4 t-card pw-ben"><h3>A change you can see</h3><p>We teach the dog to focus on its handler and reward what we want. Most owners see a change within a few weeks.</p></div>
    <div class="t s4 t-card pw-ben"><h3>Owners who live at the kennel</h3><p>Rusty and Dee live on site, and Dee is a certified veterinary technician.</p></div>
    <div class="t s4 t-green pw-ben"><h3>Open every day</h3><p>6am to 6pm, seven days a week, for drop-off, pick-up and questions.</p></div>
    <div class="t s12 t-card pw-ben wide"><h3>The right equipment, fitted</h3><p>We are official vendors for E-Collar, Julius-K9 and Herm Sprenger, and we show you how to use what you buy.</p></div>
  </div>
</div></section>

<section class="pw"><div class="wrap">
  <h2>Who trains your dog</h2>
  <div class="bento pw-gap">
    <div class="t s6 t-card pw-who">%(i_rusty)s<div><h3>Rusty Graham</h3><p class="role">Owner and head trainer</p><p>Retired from law enforcement in 2006 after 18 years, including the K9 unit as handler, trainer, supervisor and administrator. He competed nationally with his police K9 partners.</p></div></div>
    <div class="t s6 t-card pw-who">%(i_dee)s<div><h3>Dee Graham</h3><p class="role">Owner, trainer and behaviorist</p><p>Certified veterinary technician with national K9 titles. She leads the AKC S.T.A.R. Puppy class, new dogs and puppies, and tracking.</p></div></div>
  </div>
  <p class="pw-foot"><a class="tlink" href="about.html">Meet the whole team</a></p>
</div></section>

<section class="pw pw-band"><div class="wrap">
  <div class="bento">
    <div class="t s8 t-bluedk pw-quote"><blockquote>&ldquo;By the end of the session, she was a whole new dog.&rdquo;</blockquote><p>P. A. Hudson, Google review. A seven-month-old puppy that barked at every other dog, after one class with Dee.</p></div>
    <div class="t s4 t-card pw-rate"><p class="num">4.5</p><p>stars on Google, from 87 reviews. Another 43 on Facebook, where 92%% of reviewers recommend us.</p><a class="tlink" href="%(grev)s">Read all 87 reviews on Google</a></div>
    <div class="t s3 t-card pw-q"><blockquote>&ldquo;He has grown into a sweet, obedient, and confident partner.&rdquo;</blockquote><p>Katrin, Google review</p></div>
    <div class="t s3 t-card pw-q"><blockquote>&ldquo;Rusty was the first person to get back to me.&rdquo;</blockquote><p>Courtney, Google review</p></div>
    <div class="t s3 t-card pw-q"><blockquote>&ldquo;For the last year I have been regularly attending Saturday classes with Daisy.&rdquo;</blockquote><p>Daisy's owner, Google review</p></div>
    <div class="t s3 t-card pw-q"><blockquote>&ldquo;They make the process fun, yet disciplined.&rdquo;</blockquote><p>Google review</p></div>
  </div>
</div></section>
%(close)s
""" % dict(B=B, tel=TEL, phone=PHONE, grev=GREV, close=CLOSE, coin=coin(132),
           i_tr=img("training-1920w.jpg", "A dog standing inside a tire on the agility course", ""),
           i_bo=img("boarding-1920w.jpg", "A black dog drinking from a bowl at the kennel", ""),
           i_br=img("breeding-1920w.jpg", "A German shepherd nursing her puppies", ""),
           i_pr=img("protection-1920w.jpg", "A trainer working a dog on the training field", ""),
           i_rusty=img("Rusty-1920w.jpeg", "Rusty Graham", ""),
           i_dee=img("Dee-1920w.jpeg", "Dee Graham", ""))
page("index.html", "Dog Training and Boarding in North Fort Myers | Southwest Florida K9 Services",
     "Dog training, boarding, German shepherd puppies and protection training in North Fort Myers, run by a retired police K9 instructor and a certified vet tech.",
     home, '<script type="application/ld+json">%s</script>' % json.dumps(schema))

# ---------------------------------------------------------------- TRAINING
training = phead("Dog training in North Fort Myers",
                 "From a first puppy class to off-leash obedience, with a retired police K9 instructor as head trainer.",
                 "gallery%2Bheader-1920w.jpg", "A trainer bending down to a young German shepherd under the pavilion") + """
<section class="sec"><div class="wrap split">
  <div>
    <h2>If your dog does any of this, we can help.</h2>
    %(f_class)s
  </div>
  <div>
    <ul class="signs"><li>Doesn't listen</li><li>Pulls on the leash</li><li>Reacts to other animals or people</li><li>Jumps on visitors</li></ul>
    <p>We change behavior by teaching the dog to focus on its handler and rewarding what we want to see. It works on puppies, on adult dogs of any breed, and on dogs other trainers have found difficult. We work with reactive dogs, and we have kennels for aggressive ones.</p>
  </div>
</div></section>

<section class="sec paper"><div class="wrap">
  <h2>Ways to train with us</h2>
  <table class="ledger" aria-label="Ways to train">
    <tr><th scope="row">Group classes</th><td>At our facility: basic, intermediate and advanced. Pack walks in public once your dog is ready.</td></tr>
    <tr><th scope="row">Private lessons</th><td>One-on-one at our facility, in your home, or out in public where the problem happens.</td></tr>
    <tr><th scope="row">Day training</th><td>Drop your dog off in the morning and pick up by 6pm.</td></tr>
    <tr><th scope="row">Board and train</th><td>Your dog stays with us and gets private training. $100 a day, boarding included.</td></tr>
    <tr><th scope="row">Custom classes</th><td>Tell us what you need and we will build it.</td></tr>
  </table>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Everything we teach</h2>
  <div class="split" style="margin-top:36px">
    <div>
      <table class="ledger"><caption>Puppies and obedience</caption>
        <tr><th scope="row">Puppy obedience</th><td>8 to 24 weeks</td></tr>
        <tr><th scope="row">Basic obedience</th><td>All breeds, all ages</td></tr>
        <tr><th scope="row">Group obedience</th><td>Basic, intermediate, advanced</td></tr>
        <tr><th scope="row">Socialization</th><td>Around dogs and people</td></tr>
      </table>
      <table class="ledger" style="margin-top:48px"><caption>AKC classes</caption>
        <tr><th scope="row">S.T.A.R. Puppy</th><td>Dee's Saturday class</td></tr>
        <tr><th scope="row">Canine Good Citizen</th><td>The AKC C.G.C. class</td></tr>
        <tr><th scope="row">Community Canine</th><td>Advanced C.G.C.</td></tr>
        <tr><th scope="row">Urban K9</th><td>Manners in town</td></tr>
      </table>
    </div>
    <div>
      <table class="ledger"><caption>Behavior</caption>
        <tr><th scope="row">Aggressive and reactive dogs</th><td>Starts with an evaluation</td></tr>
        <tr><th scope="row">Electric collar program</th><td>Off-leash and distance work. <a href="#collar">How we use it</a></td></tr>
      </table>
      <table class="ledger" style="margin-top:48px"><caption>Working and sport</caption>
        <tr><th scope="row">Tracking</th><td>Schutzhund (working-dog sport), police and man trailing</td></tr>
        <tr><th scope="row">Scent detection</th><td>AKC, firearms, human remains</td></tr>
        <tr><th scope="row">Search work</th><td>Search and rescue tracking, human area searches, evidence search</td></tr>
        <tr><th scope="row">Police agility course</th><td>On our field</td></tr>
        <tr><th scope="row">Personal protection</th><td>With obedience. <a href="protection.html">How it works</a></td></tr>
      </table>
      <p class="note" style="margin-top:28px">Class days and times change through the year. Call <a href="%(tel)s">%(phone)s</a> for the current schedule.</p>
    </div>
  </div>
</div></section>

<section class="sec paper" id="collar"><div class="wrap split">
  <div><h2>How we use the electric collar</h2></div>
  <div>
    <p class="lede">Not in your first class, and never to teach a new command.</p>
    <p>We only bring in an electric collar after your dog already knows every command. Then it does one job: it lets you reach your dog at a distance and off leash, like an invisible leash.</p>
    <p>If you would rather train without one, say so at your evaluation and we will plan around it.</p>
  </div>
</div></section>

<section class="sec"><div class="wrap split wide-r">
  %(ph)s
  <div>
    <h2>The trainers</h2>
    <p style="margin-top:18px">Rusty teaches the advanced classes and private work. Dee leads puppies, new dogs and tracking. Chris, an Animal Behavior College graduate, runs basic skill development with Dee. Suzanne works the advanced dogs on AKC routines and Schutzhund, and earned a Schutzhund BH title with her dog Rocco.</p>
    <p><a class="tlink" href="about.html">More about the team</a></p>
  </div>
</div></section>
%(close)s
""" % dict(tel=TEL, phone=PHONE, close=CLOSE, f_class=figure(*P_CLASS),
           ph=img("327926456_570026915020393_3738120587087376055_n-1920w.jpg",
                  "Trainers and clients in blue shirts with their dogs"))
page("training.html", "Dog Training in North Fort Myers | Southwest Florida K9 Services",
     "Puppy classes, obedience, reactive dog training, AKC classes, tracking and board and train in North Fort Myers, taught by a retired police K9 instructor.",
     training)

# ---------------------------------------------------------------- BOARDING
boarding = phead("Dog boarding, $23 a night",
                 "A climate-controlled kennel where the owners live on the property and a certified vet tech is on staff.",
                 "boarding-1920w.jpg", "A black dog drinking from a bowl at the kennel") + """
<section class="sec"><div class="wrap split">
  <div><h2>What a stay looks like</h2>%(f)s</div>
  <div>
    <dl class="record">
      <div><dt>Kennel</dt><dd>Climate-controlled, indoors</dd></div>
      <div><dt>Exercise</dt><dd>Outdoor exercise area</dd></div>
      <div><dt>Overnight</dt><dd>Rusty and Dee live on site</dd></div>
      <div><dt>Health</dt><dd>Certified vet technician on staff</dd></div>
      <div><dt>Food</dt><dd>Bring your pet's regular food so nothing changes</dd></div>
      <div><dt>Bathing</dt><dd>On request</dd></div>
      <div><dt>Cats</dt><dd>Welcome</dd></div>
      <div><dt>Aggression</dt><dd>We have kennels for dogs that are aggressive with others</dd></div>
    </dl>
  </div>
</div></section>

<section class="sec paper"><div class="wrap">
  <h2>Prices</h2>
  <table class="ledger prices" aria-label="Boarding prices">
    <tr><th scope="row">Boarding</th><td>Per dog, per night</td><td class="pr">$23 a night</td></tr>
    <tr><th scope="row">Board and train</th><td>Overnight boarding plus private training every day</td><td class="pr">$100 a day</td></tr>
    <tr><th scope="row">Doggy daycare</th><td>Daytime stays</td><td class="pr">Ask us</td></tr>
  </table>
  <p class="note" style="margin-top:24px">Drop-off and pick-up are between 6am and 6pm, every day of the week.</p>
</div></section>

<section class="sec"><div class="wrap split">
  <div>
    <h2>Going away anyway? Send them home trained.</h2>
  </div>
  <div>
    <p class="lede">Board and train turns a week of boarding into a week of private lessons.</p>
    <p>Your dog stays with us and one of our trainers works with it every day. When you pick up, we show you what your dog has learned and how to keep it going at home.</p>
    <p><a class="tlink" href="training.html">See what we teach</a></p>
  </div>
</div></section>

<section class="sec dark" id="dates"><div class="wrap split">
  <div>
    <h2>Check your dates.</h2>
    <p class="lede" style="margin-top:20px">Tell us when you are away and who is staying. We will call you back to confirm.</p>
    <p>Or call <a href="%(tel)s">%(phone)s</a>.</p>
  </div>
  %(form)s
</div></section>
""" % dict(tel=TEL, phone=PHONE, form=form("board"), f=figure(*P_POINTER))
page("boarding.html", "Dog Boarding in North Fort Myers, $23 a Night | Southwest Florida K9 Services",
     "Climate-controlled dog boarding in North Fort Myers for $23 a night. Owners live on site, certified vet tech on staff. Board and train available.",
     boarding, cta=("#dates", "Check your dates"))

# ---------------------------------------------------------------- GERMAN SHEPHERDS
gsd = phead("German shepherd puppies",
            "From a breeding pair we imported from Germany, raised at our kennel in North Fort Myers.",
            "breeding-1920w.jpg", "A German shepherd nursing her puppies on a blanket") + """
<section class="sec"><div class="wrap split">
  <div><h2>Raised by people who train working dogs.</h2>%(f)s</div>
  <div>
    <p class="lede">Our breeding pair came from Germany, chosen for pedigree and temperament.</p>
    <p>Puppies go home from eight weeks old. Before they leave, we start them on the basics: house training, walking on a leash, and first obedience. You get a puppy that has already begun learning, and trainers a phone call away for everything after.</p>
    <p>From there your puppy can join Dee's AKC S.T.A.R. Puppy class, and later go on to tracking, sport or protection work if it suits the dog.</p>
  </div>
</div></section>

<section class="sec paper"><div class="wrap">
  <h2>How getting a puppy works</h2>
  <ol class="steps">
    <li><h3>Tell us about your home</h3><p>What you want the dog for, who lives with you, and your experience with the breed.</p></li>
    <li><h3>We call you about a litter</h3><p>When a litter is planned or available, we call the people on our list and invite you to visit.</p></li>
    <li><h3>Pick up from eight weeks</h3><p>Your puppy comes home started on house, leash and basic manners.</p></li>
  </ol>
</div></section>

<section class="sec dark" id="litter"><div class="wrap split">
  <div>
    <h2>Join the litter list.</h2>
    <p class="lede" style="margin-top:20px">We do not always have puppies. Leave your details and we will call when we do.</p>
    <p>Or call <a href="%(tel)s">%(phone)s</a> to ask about upcoming litters.</p>
  </div>
  %(form)s
</div></section>
""" % dict(tel=TEL, phone=PHONE, form=form("litter"), f=figure(*P_BALL))
page("german-shepherds.html", "German Shepherd Puppies in Southwest Florida | Southwest Florida K9 Services",
     "German shepherd puppies from an imported German breeding pair, raised in North Fort Myers and started on basic training before they go home.",
     gsd, cta=("#litter", "Join the litter list"))

# ---------------------------------------------------------------- PROTECTION
prot = phead("Protection training",
             "A family dog first. Taught to protect on command by a retired police K9 instructor.",
             "protection-1920w.jpg", "A trainer working a dog on the training field") + """
<section class="sec"><div class="wrap split">
  <div><h2>Not every dog should do this. We will tell you honestly.</h2>%(f)s</div>
  <div>
    <p class="lede">Protection work starts with an evaluation of your dog's temperament, skills and drive.</p>
    <p>A dog with the right temperament can learn to protect and still be safe and steady at home. A dog with the wrong one should not be taught to bite. As a K9 instructor and evaluator, Rusty knows how to tell the two apart.</p>
    <p>If your dog is not suited to it, we will say so, and point you to obedience training that makes the dog safer and easier to live with.</p>
  </div>
</div></section>

<section class="sec paper"><div class="wrap">
  <h2>What a protection dog learns</h2>
  <table class="ledger" aria-label="What a protection dog learns">
    <tr><th scope="row">Obedience first</th><td>Protection is taught together with obedience. Control comes before everything else.</td></tr>
    <tr><th scope="row">Identifying a threat</th><td>Telling a real threat from a visitor, a stranger on the street or a delivery.</td></tr>
    <tr><th scope="row">Protecting family and property</th><td>Acting on your command, and stopping on your command.</td></tr>
    <tr><th scope="row">Responding to an intruder</th><td>At home and on your property.</td></tr>
  </table>
</div></section>

<section class="sec"><div class="wrap split">
  <div><h2>Looking for a dog, not just training?</h2></div>
  <div>
    <p class="lede">We also have dogs bred for protection work, and protection packages that include the dog and its training.</p>
    <p>Availability changes, so the best way to find out is to call and tell us what you need the dog for.</p>
    <p><a class="tlink" href="german-shepherds.html">About our German shepherds</a></p>
  </div>
</div></section>
%(close)s
""" % dict(close=CLOSE, f=figure(*P_HEEL))
page("protection.html", "Protection Dog Training in Southwest Florida | Southwest Florida K9 Services",
     "Personal protection training built on obedience, taught in North Fort Myers by a retired police K9 instructor and evaluator. Starts with an evaluation.",
     prot)

# ---------------------------------------------------------------- ABOUT
about = phead("Rusty and Dee Graham",
              "A retired police K9 instructor and a certified vet tech, both lifelong Lee County residents.",
              "327926456_570026915020393_3738120587087376055_n-1920w.jpg",
              "Trainers and clients in blue shirts with their dogs") + """
<section class="sec"><div class="wrap split bio">
  %(i_rusty)s
  <div>
    <h2>Rusty</h2>
    <p class="lede" style="margin-top:18px">Owner and head trainer. Rusty retired from law enforcement in 2006 after 18 years.</p>
    <p>Much of that time was in the K9 unit, where he worked as a handler, then a trainer, a supervisor and an administrator. He competed nationally with his police K9 partners and took top honors.</p>
    <dl class="record" style="margin-top:28px">
      <div><dt>Instructor</dt><dd>K9 instructor and K9 evaluator/judge with the Florida Department of Law Enforcement</dd></div>
      <div><dt>Associations</dt><dd>United States Police Canine Association and National Police Canine Association</dd></div>
      <div><dt>Certification</dt><dd>Certified obedience instructor, Penn Foster</dd></div>
    </dl>
  </div>
</div></section>

<section class="sec paper"><div class="wrap split bio">
  %(i_dee)s
  <div>
    <h2>Dee</h2>
    <p class="lede" style="margin-top:18px">Owner, trainer and behaviorist. Dee is a certified veterinary technician with national K9 titles.</p>
    <p>She has had animals around her since she brought kittens home at about four years old. She began teaching after training her own German shepherd, Casey, first in small classes for friends and coworkers.</p>
    <p>Today she leads new dogs and puppies, the AKC S.T.A.R. Puppy class and tracking. She trains her own Schutzhund-titled dog, Kiwi.</p>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <h2>The trainers</h2>
  <div class="people" style="margin-top:36px">
    <div class="mini">
      %(i_chris)s
      <div><h3>Chris</h3><p style="margin-top:10px">An Animal Behavior College graduate. Chris runs the basic skill development class with Dee, working with puppies and new dog-and-owner teams.</p></div>
    </div>
    <div class="mini">
      %(i_suz)s
      <div><h3>Suzanne</h3><p style="margin-top:10px">Suzanne works the advanced dogs on AKC routines and Schutzhund. She earned a Schutzhund BH title with her dog Rocco.</p></div>
    </div>
  </div>
</div></section>

<section class="sec paper"><div class="wrap split">
  <div><h2>How we train</h2></div>
  <div>
    <p class="lede">We change behavior with positive reinforcement, and by teaching the dog to keep its attention on its handler.</p>
    <p>Most of our work has always been with pets owned by ordinary families.</p>
    <p><a class="tlink" href="training.html">See the training programs</a></p>
  </div>
</div></section>
%(close)s
""" % dict(close=CLOSE,
           i_rusty=img("Rusty-1920w.jpeg", "Rusty Graham", "photo tall"),
           i_dee=img("Dee-1920w.jpeg", "Dee Graham", "photo tall"),
           i_chris=img("Chris-1920w.jpeg", "Chris, trainer", ""),
           i_suz=img("Suzanne-1920w.jpeg", "Suzanne, trainer", ""))
page("about.html", "About Rusty and Dee Graham | Southwest Florida K9 Services",
     "Southwest Florida K9 Services is run by Rusty Graham, a retired police K9 instructor and evaluator, and Dee Graham, a certified vet technician.",
     about)

# ---------------------------------------------------------------- CONTACT
contact = """
<section class="sec dark"><div class="wrap split contact">
  <div>
    <h1>Book an evaluation</h1>
    <p class="lede" style="margin-top:20px">Bring your dog in and sit down with us. We will work out what your dog needs and which class or program fits.</p>
  </div>
  %(form)s
  <div>
    <dl class="record">
      <div><dt>Call</dt><dd><a href="%(tel)s">%(phone)s</a></dd></div>
      <div><dt>Open</dt><dd>Every day, 6am to 6pm</dd></div>
      <div><dt>Find us</dt><dd>6230 Mellow Drive, North Fort Myers, FL&nbsp;33917<br><a href="%(maps)s">Get directions</a></dd></div>
      <div><dt>Boarding</dt><dd><a href="boarding.html#dates">Check boarding dates</a></dd></div>
      <div><dt>Puppies</dt><dd><a href="german-shepherds.html#litter">Join the litter list</a></dd></div>
    </dl>
  </div>
</div></section>
<section class="sec paper" aria-label="Map"><div class="wrap"><iframe class="map" title="Map to 6230 Mellow Drive, North Fort Myers" loading="lazy" src="https://www.google.com/maps?q=6230+Mellow+Drive,+North+Fort+Myers,+FL+33917&amp;output=embed"></iframe></div></section>
""" % dict(tel=TEL, phone=PHONE, form=form("eval"), maps=MAPS)
page("contact.html", "Book an Evaluation | Southwest Florida K9 Services",
     "Book a dog training evaluation, check boarding dates or ask about German shepherd puppies. Call (239) 633-5844, open every day 6am to 6pm.",
     contact, cta=None)
print("built", sorted(os.listdir(OUT)))
