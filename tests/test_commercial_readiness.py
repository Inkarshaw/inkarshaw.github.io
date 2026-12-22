"""Regression checks for ClearExams mobile navigation and freshness transparency."""
import json
import re
from pathlib import Path
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def content(path):
    return (ROOT / path).read_text(encoding="utf-8")


class CommercialReadinessTests(unittest.TestCase):
    def test_exam_hubs_have_keyboard_accessible_mobile_navigation(self):
        for path in ("tnpsc.html", "upsc.html"):
            with self.subTest(path=path):
                text = content(path)
                self.assertIn('class="mobile-site-nav"', text)
                self.assertIn('<summary>☰ Menu</summary>', text)
                self.assertIn('class="mobile-site-nav-links"', text)
                self.assertIn('href="index.html">Home</a>', text)
                self.assertIn('@media(max-width:850px){.mobile-site-nav{display:block}}', text)

    def test_core_student_pages_have_shared_mobile_navigation(self):
        for path in ("start.html", "practice.html", "textbook-quiz.html",
                     "ncert-school-book-quiz.html", "dashboard.html", "pyq-hub.html"):
            with self.subTest(path=path):
                text = content(path)
                self.assertIn('class="ce-mobile-menu"', text)
                self.assertIn('class="ce-mobile-panel"', text)
                self.assertIn('aria-label="Mobile site navigation"', text)
                self.assertIn('assets/css/mobile-navigation.css', text)
                self.assertIn('href="daily-quiz.html"', text)
        css = content("assets/css/mobile-navigation.css")
        self.assertIn(".ce-mobile-panel a:focus-visible", css)
        self.assertIn("@media(max-width:900px)", css)

    def test_home_navigation_is_accessible_and_dismissible(self):
        page = content("index.html")
        self.assertIn('class="home-menu"', page)
        self.assertIn('aria-label="Study sections"', page)
        self.assertIn('class="skip-link" href="#mainContent"', page)
        self.assertIn('a:focus-visible,button:focus-visible', page)
        self.assertNotIn('aria-controls="mobileMenu"', page)


    def test_mobile_browser_smoke_is_configured(self):
        workflow = content(".github/workflows/mobile-browser-smoke.yml")
        self.assertIn("chromium-student-journey", workflow)
        self.assertIn("node tests/smoke_student_journey.mjs", workflow)

    def test_sitemap_has_no_escaped_line_break_literals(self):
        text = content("sitemap.xml")
        self.assertNotIn(r"\n", text)
        tree = ET.fromstring(text)
        locations = [node.text for node in tree.iter() if node.tag.endswith("loc")]
        self.assertGreaterEqual(len(locations), 30)
        self.assertEqual(len(locations), len(set(locations)))

    def test_archive_exposes_missing_recent_editions(self):
        page = content("current-affairs/text/index.html")
        self.assertIn('id="editionFreshness"', page)
        self.assertIn('updateEditionFreshness(latest.date)', page)
        self.assertIn("updateEditionFreshness(holder.querySelector(", page)
        home = content("index.html")
        self.assertIn('href="current-affairs/text/"', home)
        editions = json.loads(content("current-affairs/text/editions.json"))
        self.assertTrue(editions)


    def test_notifications_do_not_falsely_share_one_review_date(self):
        script = content("assets/js/exam-notifications.js")
        self.assertIn("Object.entries(policy.boards||{})", script)
        self.assertIn("REVIEW OVERDUE:", script)
        self.assertNotIn("Other exam boards last manually reviewed", script)

    def test_freshness_monitor_is_issue_deduplicated(self):
        workflow = content(".github/workflows/current-affairs-freshness.yml")
        self.assertIn('55 16 * * *', workflow)
        self.assertIn('Asia/Kolkata', content('scripts/check_current_affairs_freshness.py'))
        self.assertIn('gh issue list --state open', workflow)
        self.assertIn('gh issue close', workflow)

    def test_home_is_accessible_and_follows_text_only_current_affairs_policy(self):
        home = content("index.html")
        self.assertIn('class="skip-link" href="#mainContent"', home)
        self.assertIn('id="mainContent"', home)
        self.assertIn('a:focus-visible,button:focus-visible', home)
        self.assertIn('@media(prefers-reduced-motion:reduce)', home)
        self.assertIn('href="current-affairs/text/"', home)
        self.assertIn('class="home-label">Current Affairs</span>', home)
        self.assertNotIn('href="current-affairs/compilations.html"', home)


    def test_old_pdf_daily_page_is_clearly_historical(self):
        page = content("current-affairs/daily.html")
        self.assertIn("Historical PDF edition", page)
        self.assertIn("All historical PDFs", page)
        self.assertIn('href="text/"', page)
        self.assertNotIn("Open compilations →", page)

    def test_legacy_pdf_page_cannot_claim_new_auto_published_compilations(self):
        page = content("current-affairs/compilations.html")
        self.assertIn("Historical PDF archive", page)
        self.assertIn("No new PDF compilations are being issued.", page)
        self.assertIn('href="text/"', page)
        self.assertNotIn("rebuilt automatically as new daily Current Affairs PDFs are published", page)

    def test_home_resource_directory_matches_current_quiz_banks(self):
        """Exam-specific resources appear only after choosing an exam."""
        home = content("index.html")
        resources = content("exam-resources.html")
        for href in ("daily-quiz.html", "current-affairs/text/"):
            self.assertIn(f'href="{href}"', home)
        for href in ("pyq-hub.html", "syllabus.html", "practice.html", "study-materials.html"):
            self.assertNotIn(f'href="{href}"', home)
        self.assertEqual(home.count('class="exam-choice-link" href="exam-resources.html?'), 8)
        for label in ("Syllabus", "PYQs", "MCQs", "Study Materials"):
            self.assertIn(f"resource('{label}'", resources)
        self.assertEqual(home.count('class="home-menu"'), 1)
        self.assertNotIn('class="quickgrid"', home)
        self.assertNotIn('curated Firsts &amp; Fathers MCQs', home)


    def test_daily_quiz_mobile_accessibility_labels_and_contrast(self):
        page = content("daily-quiz.html")
        self.assertIn('<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">C</span>', page)
        self.assertIn('<a class="back" href="index.html" aria-label="Back to home">', page)
        self.assertIn('.target-context a{font-weight:850;color:#1654b8;', page)
        self.assertIn('html[data-ce-theme="dark"] .target-context a{color:#b8d2ff}', page)
        self.assertNotIn('aria-label="ClearExams home"', page)

    def test_home_defers_nonessential_analytics_without_breaking_event_queue(self):
        home = content("index.html")
        self.assertNotIn('<script async src="https://www.googletagmanager.com/gtag/js?', home)
        self.assertIn("window.dataLayer=window.dataLayer||[]", home)
        self.assertIn("function gtag(){dataLayer.push(arguments)}", home)
        self.assertIn("window.addEventListener('load',()=>{", home)
        self.assertIn("window.setTimeout(()=>{", home)
        self.assertIn("},4500);", home)
        self.assertIn("script.dataset.ceAnalytics='true'", home)
        self.assertIn('class="home-menu"', home)
        self.assertNotIn('href="start.html">Start</a>', home)


if __name__ == "__main__":
    unittest.main()
