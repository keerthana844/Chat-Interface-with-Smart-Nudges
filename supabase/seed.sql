-- Minimal seed with a few FAQs and categories to validate matching

insert into faq_entries (category, question, answer, keywords, related_questions) values
('Testing & Hormones',
 'What is AMH and why does it matter?',
 'AMH measures your ovarian reserve and helps estimate your egg supply. It\'s useful for understanding timeline and planning testing or interventions.',
 array['amh','anti-mullerian','egg reserve','ovarian reserve','testing','hormones'],
 null),
('Testing & Hormones',
 'When should I get fertility testing?',
 'Testing is helpful any time you want clarity, especially if you\'re over 30, have irregular cycles, or have been trying 6-12 months without success.',
 array['fertility testing','when to test','testing timing','hormones','labs','bloodwork'],
 null),
('Age & Fertility',
 'How does age affect my fertility?',
 'Fertility gradually declines with age, primarily due to egg quantity and quality changes. Knowing your baseline can guide smart planning.',
 array['age','egg quality','timeline','over 35','clock'],
 null),
('Conception & Ovulation',
 'Should I track ovulation?',
 'Tracking ovulation can improve timing and conception chances. Methods include LH strips, basal body temperature, or apps as a starting point.',
 array['ovulation','lh','timing','basal','track','conceive'],
 null);

