---
title: Memory Club at Sierra College
description: Memory Club at Sierra College is getting started. It isn’t an official college club yet.
club_page: true
show: contact
templateEngineOverride: njk,md
---
{# The lines with "include" show the sign-up link and the meetings from settings.yml. Leave them as they are. #}
{club} at Sierra College is getting started. It isn’t an official college club yet.

## Sign up

{% include "sign-up.njk" %}

## Who can join

Any current Sierra College student. You don’t need any experience or a good memory.

The one exception is high school students in Dual Enrollment or Academic Enrichment. College rules don’t let them take part in clubs yet.

## What the form will ask

- Whether you’re a current Sierra College student
- Your name
- Your Sierra College email address
- Your Discord username (optional)
- Whether you’d like to help start the club (optional). It isn’t a commitment.

## Meetings

{% include "meetings.njk" %}

We’ll meet in person on campus, with a faculty advisor once we have one.

At the first meeting, we’ll ask which classes you’re taking and practice on those. After that, each meeting will cover one technique, and you’ll use it on your own notes.

### At meetings, you can:

- use [a version without mental pictures](/accessibility/#you-dont-need-to-see-pictures-in-your-head), without giving a reason
- pass when it’s your turn to share or recall
- answer in writing, aloud, or only to yourself
- step out and come back

If something would make it easier to take part, tell us before the meeting if you can. We’ll do what we can, and we’ll be honest about what we can’t do.

We’re a student club, so we can’t arrange official accommodations for your classes. Contact the college’s accessibility services for those.

## Officer roles

The club is planned around four officers:

- **President:** runs the meetings, speaks for the club, and works with our faculty advisor once we have one.
- **Vice president:** fills in for the president and represents the club at the Inter Club Council, where the college’s student clubs meet.
- **Secretary:** prepares agendas, keeps the minutes and tells members about meetings.
- **Treasurer:** keeps the budget and financial records.

{% if club.club_label %}
## What “{{ club.club_label }}” means

It’s the college’s label for students who are working to start an official club. We’re in that process now.
{% endif %}
