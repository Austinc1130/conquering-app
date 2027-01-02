# Conquering 2027

A daily dashboard: today's focus with automatic priority, habits, money goals that grow with each deposit, long-term goals with countdowns, a daily verse, workouts, projects, a journal, and a grade for every day.

Plain HTML, CSS and JavaScript with no build step. It installs to a phone's home screen and works offline. Everything a person enters stays in their own browser; use Settings, Copy a backup to move it to another device.

- `core.js`: saving, priority ranking and grading
- `app.js`: screens, setup questions and dialogs
- `style.css`: layout and colour looks
- `banners/`: photos for the dashboard and goals
- `verses.js`: daily verses. Scripture quotations taken from The Holy Bible, New International Version® NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.® Used by permission. All rights reserved worldwide.
- `sw.js`: offline support

## Year view

`year/` is a second look at the same data: an opening animation, then Home, Today, My year, Big goals, Habits, Balance, Dreams, It adds up, Reading and Notes. It shares `core.js`, so goals, habits and photos saved in the classic dashboard appear in both. Fonts in `year/f` are under the SIL Open Font License.
