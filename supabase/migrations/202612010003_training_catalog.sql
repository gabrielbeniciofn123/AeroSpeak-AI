begin;
-- Original public practice material, not official or confidential exam content.
insert into public.question_categories(id,slug,name,is_published) values
 ('10000000-0000-4000-8000-000000000001','aviation-topics','{"pt":"Experiência e aviação","en":"Experience and aviation"}',true),
 ('10000000-0000-4000-8000-000000000002','pilot-interaction','{"pt":"Comunicação ATC","en":"ATC communication"}',true),
 ('10000000-0000-4000-8000-000000000003','unexpected-situations','{"pt":"Situações inesperadas","en":"Unexpected situations"}',true),
 ('10000000-0000-4000-8000-000000000004','picture-discussion','{"pt":"Descrição e discussão","en":"Description and discussion"}',true);
insert into public.question_bank(category_id,part,difficulty,prompt,reference_answer,tip,is_published) values
 ('10000000-0000-4000-8000-000000000001','aviation_topics','intermediate','What inspired you to become a pilot?','I have always been interested in aviation. I enjoy the combination of preparation, teamwork and clear communication.','{"pt":"Organize sua resposta em passado, presente e futuro.","en":"Organize your answer around past, present and future."}',true),
 ('10000000-0000-4000-8000-000000000001','aviation_topics','intermediate','Describe how you prepare for a flight.','First, I review relevant information. Then, I coordinate with the crew and prepare for the flight.','{"pt":"Use conectores para organizar ideias.","en":"Use connectors to organize ideas."}',true),
 ('10000000-0000-4000-8000-000000000002','interacting_as_a_pilot','intermediate','How would you ask a controller to clarify an instruction?','I would ask the controller to repeat the specific part that I did not understand.','{"pt":"Seja específico ao pedir esclarecimentos.","en":"Be specific when asking for clarification."}',true),
 ('10000000-0000-4000-8000-000000000002','interacting_as_a_pilot','advanced','Explain to ATC why you need to deviate due to weather.','AeroSpeak 245, requesting deviation to the right of track due to weather ahead.','{"pt":"Exemplo de linguagem; siga seus procedimentos operacionais.","en":"Language example; follow your operational procedures."}',true),
 ('10000000-0000-4000-8000-000000000003','unexpected_situations','advanced','A passenger needs medical assistance. Explain the situation and your communication priorities.','I would coordinate with the cabin crew, obtain relevant information and communicate our intentions clearly.','{"pt":"Explique o contexto, a prioridade e a intenção.","en":"Explain the context, priority and intention."}',true),
 ('10000000-0000-4000-8000-000000000003','unexpected_situations','advanced','Your destination is unavailable due to weather. Explain the change to your passengers.','The weather at our destination has deteriorated. We will use an alternate airport and provide further information when available.','{"pt":"Adapte a linguagem ao público.","en":"Adapt your language to the audience."}',true),
 ('10000000-0000-4000-8000-000000000004','picture_description_and_discussion','intermediate','Describe an aircraft on an apron and discuss possible operational challenges.','There is a commercial aircraft on the apron. Ground personnel need to coordinate clearly and maintain situational awareness.','{"pt":"Separe observações de inferências.","en":"Separate observations from inferences."}',true),
 ('10000000-0000-4000-8000-000000000004','picture_description_and_discussion','advanced','Compare a busy airport apron with a quiet one and discuss communication challenges.','A busy apron involves more vehicles and personnel, which makes clear coordination particularly important.','{"pt":"Compare os cenários e desenvolva um exemplo.","en":"Compare the scenarios and develop an example."}',true);
insert into public.subscription_plans(id,name,price_monthly_cents,price_annual_monthly_cents,features,is_published,checkout_enabled) values
 ('essentials','Essentials',7900,6300,'["guided-practice","study-plan"]',true,false),
 ('professional','Professional',14900,11900,'["guided-practice","study-plan","future-ai-exam"]',true,false),
 ('command','Command',24900,19900,'["guided-practice","study-plan","future-advanced-paths"]',true,false);
commit;
