/*
 * English counterparts of the verified site content that index.html carries
 * in German: career stations, background, volunteering and the legal texts.
 * Copied verbatim from the site content, not rephrased (see CREDITS.md).
 * Interface strings and the lab texts live in i18n.js.
 *
 * Classic script, loaded after i18n.js.
 */
(function (root) {
  'use strict';

  root.V8Content = {
    en: {
      'career.now': 'present',
      'drk.alt': 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      'drk.caption': 'In German Red Cross gear in front of an emergency vehicle, Dortmund',
      'drk.f1.label': 'Organization',
      'drk.f2.label': 'Active since',
      'drk.f2.value': 'June 2025',
      'drk.f3.label': 'Qualification',
      'drk.f3.value': 'Medical assistant since December 2025',
      'drk.p1': 'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
      'drk.p2': 'The work is about teamwork, calm decisions and practical help on site when many things are happening at once.',
      'drk.title': 'Volunteering with DRK Dortmund',
      'edu1.title': 'Certified Specialist in Application Development',
      'edu2.title': 'Certified Trainer for IT Specialists in Systems Integration',
      'hero.alt': 'Portrait of Tedd Schreiner on a staircase',
      'lang1.level': 'Native',
      'lang1.name': 'German',
      'lang2.level': 'Professional working proficiency',
      'lang2.name': 'English',
      'legal.imprint.title': 'Legal Notice',
      'legal.privacy.title': 'Privacy Policy',
      's1.h1': 'Network automation with Ansible, REST and vendor-specific network platforms.',
      's1.h2': 'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
      's1.h3': 'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
      's1.h4': 'Virtual network lab for topology understanding, testing and reproducible scenarios.',
      's1.summary': 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.',
      's1.t4': 'Network Platforms',
      's2.h1': 'Modernization of network, server, database and monitoring systems.',
      's2.h2': 'Introduction of Microsoft 365 and endpoint management processes.',
      's2.h3': 'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
      's2.h4': 'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.',
      's2.role': 'IT Systems Administrator',
      's2.summary': 'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.',
      's3.h1': 'Automated evaluation of campaign KPIs with Python and APIs.',
      's3.h2': 'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
      's3.h3': 'Operating cloud and on-premise systems for internal and external web projects.',
      's3.summary': 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.',
      's4.h1': 'Administration of Linux systems and AWS-based environments.',
      's4.h2': 'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
      's4.h3': 'Implementing own client and product projects as founder.',
      's4.role': 'Founder and Software Developer',
      's4.summary': 'Independent work on web projects, Linux systems and automated development and operations environments.',
      's5.h1': 'Development of web applications, shop extensions and integrations.',
      's5.h2': 'Use of PHP, Symfony and Magento in production shop projects.',
      's5.h3': 'Contribution to development and staging environments with Vagrant and Docker.',
      's5.summary': 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.',
      'story.p1': 'My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.',
      'story.p2': 'Because of that, I do not see technical work as operations alone, but also as the design of workflows: a good system needs to be understandable, maintainable and explainable. It should make deployments, changes and decisions easier to follow.',
      'story.p3': 'Today my focus is on cloud and infrastructure topics, CI/CD workflows, network automation, ITSM processes and AI-assisted engineering workflows. What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations.',
      'tech.label': 'Technologies'
    },

    /* Whole documents: the German and English structures differ. */
    html: {
      en: {
        'legal.imprint': [
          '<p class="legal-lede">Provider information and contact details.</p>',
          '<h3>Provider Information</h3>',
          '<address>Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Germany</address>',
          '<h3>Contact</h3>',
          '<p>Email: <a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></p>',
          '<h3>Responsible for Content</h3>',
          '<p>Tedd Schreiner</p>',
          '<h3>Dispute Resolution</h3>',
          '<p>I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.</p>',
          '<h3>Liability for Content</h3>',
          '<p>The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.</p>',
          '<h3>Liability for Links</h3>',
          '<p>This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.</p>',
          '<h3>Copyright</h3>',
          '<p>The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.</p>'
        ].join('\n'),
        'legal.privacy': [
          '<p class="legal-lede">Information about the processing of personal data on this static website.</p>',
          '<p>This privacy policy explains which personal data is processed when you visit this website or get in touch with me.</p>',
          '<h3>Controller</h3>',
          '<address>Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Germany<br><a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></address>',
          '<h3>General Principles</h3>',
          '<p>This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.</p>',
          '<h3>Hosting and Server Logs</h3>',
          '<p>When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.</p>',
          '<h3>Contact Requests</h3>',
          '<p>If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.</p>',
          '<p>If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery.</p>',
          '<h3>Cookies and Local Storage</h3>',
          '<p>This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.</p>',
          '<h3>Google Analytics</h3>',
          '<p>After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>.</p>',
          '<p>Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent.</p>',
          '<h3>Recipients of Personal Data</h3>',
          '<p>Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.</p>',
          '<h3>Retention Period</h3>',
          '<p>Personal data is stored only for as long as necessary for the respective purpose or as required by law.</p>',
          '<h3>Your Rights</h3>',
          '<p>Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.</p>',
          '<h3>Changes to This Privacy Policy</h3>',
          '<p>This privacy policy will be updated when the website, the services used or the legal requirements change.</p>',
          '<h3>Status</h3>',
          '<p>July 2026</p>'
        ].join('\n')
      }
    }
  };
}(typeof globalThis !== 'undefined' ? globalThis : this));
