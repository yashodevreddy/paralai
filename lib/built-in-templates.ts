import { VariableField } from "./types";

export interface BuiltInTemplate {
  slug: string;
  title: string;
  category: string;
  jurisdiction: string;
  originalText: string;
  variables: string[];
  variableSchema: VariableField[];
  description: string;
}

// ---------------------------------------------------------------------------
// NDA (Mutual / Bilateral)
// ---------------------------------------------------------------------------

const NDA_TEXT = `NON-DISCLOSURE AGREEMENT

(Mutual / Bilateral)

[To be executed on Non-Judicial Stamp Paper of appropriate value as per the Stamp Act applicable in the relevant State of India]

This Non-Disclosure Agreement ("Agreement") is made and executed at {{execution_place}} on this {{execution_day}} day of {{execution_month}}, {{execution_year}} ("Effective Date").



BY AND BETWEEN



{{first_party_name}}, a company incorporated under the Companies Act, 2013 / a partnership firm registered under the Indian Partnership Act, 1932 / a Limited Liability Partnership registered under the Limited Liability Partnership Act, 2008 / an individual residing at {{first_party_address}}, having its registered office / principal place of business at {{first_party_address}}, PAN: {{first_party_pan}}, CIN/LLPIN: {{first_party_cin}}, represented by its authorised signatory {{first_party_signatory}} (hereinafter referred to as the "First Party", which expression shall, unless repugnant to the context or meaning thereof, be deemed to mean and include its successors-in-interest and permitted assigns) of the ONE PART;



AND



{{second_party_name}}, a company incorporated under the Companies Act, 2013 / a partnership firm registered under the Indian Partnership Act, 1932 / a Limited Liability Partnership registered under the Limited Liability Partnership Act, 2008 / an individual residing at {{second_party_address}}, having its registered office / principal place of business at {{second_party_address}}, PAN: {{second_party_pan}}, CIN/LLPIN: {{second_party_cin}}, represented by its authorised signatory {{second_party_signatory}} (hereinafter referred to as the "Second Party", which expression shall, unless repugnant to the context or meaning thereof, be deemed to mean and include its successors-in-interest and permitted assigns) of the OTHER PART.



The First Party and the Second Party are hereinafter individually referred to as a "Party" and collectively as the "Parties".

RECITALS / WHEREAS

A. The Parties are exploring the possibility of entering into a business relationship in connection with {{business_purpose}} (the "Purpose").

B. In furtherance of the Purpose, each Party may disclose to the other certain Confidential Information (as defined below).

C. The Parties wish to record the terms and conditions on which such Confidential Information shall be disclosed, received, used and protected, in accordance with the laws of India, including but not limited to the Indian Contract Act, 1872, the Information Technology Act, 2000 (and the rules framed thereunder, including the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011), the Digital Personal Data Protection Act, 2023, and the Copyright Act, 1957.



NOW, THEREFORE, in consideration of the mutual covenants and promises set forth herein and other good and valuable consideration, the receipt and adequacy of which is hereby acknowledged, the Parties hereby agree as follows:

1. DEFINITIONS AND INTERPRETATION

1.1 In this Agreement, unless the context otherwise requires, the following terms shall have the meanings ascribed to them below:

"Affiliate" means, in relation to a Party, any entity that directly or indirectly Controls, is Controlled by, or is under common Control with such Party, where "Control" shall have the meaning ascribed to it under the Companies Act, 2013.

"Confidential Information" means any and all non-public, proprietary or confidential information of a Party (the "Disclosing Party") disclosed, whether before or after the Effective Date, to the other Party (the "Receiving Party"), in any form (whether oral, written, electronic, visual, magnetic, machine-readable or otherwise), and whether or not specifically marked or identified as "confidential", including but not limited to: (i) trade secrets, know-how, inventions, processes, designs, source code, object code, algorithms, technical data, formulae and specifications; (ii) business plans, marketing strategies, financial information, pricing, customer and supplier lists, and prospects; (iii) personnel information; (iv) the existence and contents of this Agreement and discussions between the Parties; and (v) any "sensitive personal data or information" and "personal information" as defined under the Information Technology Act, 2000 and rules framed thereunder, and "personal data" as defined under the Digital Personal Data Protection Act, 2023.

"Representatives" means, with respect to a Party, its directors, officers, employees, Affiliates, professional advisors (including legal, financial, tax and technical advisors), agents and contractors who have a need to know the Confidential Information for the Purpose.

1.2 Interpretation: (a) headings are for convenience only and shall not affect interpretation; (b) words importing the singular include the plural and vice versa; (c) references to statutes include any statutory modification or re-enactment thereof; (d) "including" means "including without limitation".

2. PURPOSE

2.1 The Receiving Party shall use the Confidential Information solely for the Purpose set out in Recital A and for no other purpose whatsoever, without the prior written consent of the Disclosing Party.

2.2 Nothing in this Agreement shall obligate either Party to disclose any particular information or to enter into any further agreement or business relationship.

3. EXCLUSIONS FROM CONFIDENTIAL INFORMATION

3.1 The obligations of confidentiality under this Agreement shall not apply to information which the Receiving Party can demonstrate, by contemporaneous written records:

(a) was already in the lawful possession of the Receiving Party, free of any obligation of confidentiality, prior to disclosure by the Disclosing Party;

(b) is or becomes part of the public domain through no act or omission of the Receiving Party or its Representatives in breach of this Agreement;

(c) is lawfully received by the Receiving Party from a third party who is not under any obligation of confidentiality to the Disclosing Party; or

(d) is independently developed by the Receiving Party without reference to or reliance upon the Confidential Information of the Disclosing Party.

4. OBLIGATIONS OF THE RECEIVING PARTY

4.1 The Receiving Party shall:

(a) hold the Confidential Information in strict confidence and protect it with at least the same degree of care as it uses to protect its own confidential information of like importance, but in no event less than reasonable care;

(b) not disclose, publish, communicate or make available, directly or indirectly, the Confidential Information to any third party, other than its Representatives on a strict "need-to-know" basis, and only after such Representatives have been informed of the confidential nature of such information and are bound by written obligations of confidentiality at least as protective as those contained herein;

(c) not use the Confidential Information for any purpose other than the Purpose;

(d) not copy, reproduce, reverse engineer, decompile or disassemble the Confidential Information, in whole or in part, except as strictly necessary for the Purpose;

(e) implement and maintain reasonable security practices and procedures, in accordance with the Information Technology Act, 2000 and the rules framed thereunder (including the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011), and the Digital Personal Data Protection Act, 2023, to protect the Confidential Information against unauthorised access, use, disclosure, alteration or destruction;

(f) promptly notify the Disclosing Party in writing upon becoming aware of any unauthorised use, disclosure or loss of, or access to, any Confidential Information, and take all reasonable steps to mitigate the effects of such breach and prevent its recurrence; and

(g) be liable for any breach of this Agreement by its Representatives as if such breach were committed by the Receiving Party itself.

5. PERMITTED DISCLOSURE BY OPERATION OF LAW

5.1 If the Receiving Party is required to disclose any Confidential Information by an order of a court, tribunal, regulatory authority or governmental body of competent jurisdiction in India, or by any applicable law, the Receiving Party shall, to the extent legally permissible, give the Disclosing Party prompt prior written notice of such requirement so that the Disclosing Party may seek an appropriate protective order or other appropriate remedy, and shall reasonably cooperate (at the Disclosing Party's cost) with the Disclosing Party in such efforts.

5.2 The Receiving Party shall disclose only that portion of the Confidential Information that it is legally compelled to disclose, and shall use reasonable efforts to obtain confidential treatment for such information.

6. INTELLECTUAL PROPERTY AND OWNERSHIP

6.1 All Confidential Information, including all intellectual property rights therein (including but not limited to copyrights, patents, trade marks, designs, and trade secrets), shall remain the sole and exclusive property of the Disclosing Party.

6.2 No licence, right, title or interest in or to any Confidential Information or any intellectual property right is granted, transferred or conveyed to the Receiving Party under or by virtue of this Agreement, whether by implication, estoppel or otherwise, except the limited right to use the Confidential Information solely for the Purpose.

7. NO REPRESENTATIONS OR WARRANTIES

7.1 The Confidential Information is provided on an "AS IS" basis. The Disclosing Party makes no representation or warranty, express or implied, as to the accuracy, completeness, condition, merchantability, suitability or fitness for any particular purpose of the Confidential Information.

7.2 The Disclosing Party shall have no liability to the Receiving Party or to any third party arising out of the use of or reliance upon the Confidential Information by the Receiving Party.

8. TERM AND TERMINATION

8.1 This Agreement shall commence on the Effective Date and shall remain in force for a period of {{agreement_term_years}} ({{agreement_term_words}}) years (the "Term"), unless earlier terminated in accordance with this Clause.

8.2 Either Party may terminate this Agreement at any time by giving thirty (30) days' prior written notice to the other Party. Such termination shall apply only to Confidential Information disclosed after the effective date of termination; the obligations of confidentiality and non-use under this Agreement shall continue to apply in full to all Confidential Information disclosed prior to the effective date of termination, for the period specified in Clause 8.3.

8.3 Notwithstanding any expiry or termination of this Agreement, the obligations of confidentiality and non-use set forth herein shall continue to apply to all Confidential Information disclosed prior to such expiry or termination for a further period of {{survival_period_years}} ({{survival_period_words}}) years from the date of expiry or termination; provided that, in respect of any Confidential Information that constitutes a "trade secret", such obligations shall continue in perpetuity, or for so long as such information retains its character as a trade secret, whichever is earlier.

9. RETURN OR DESTRUCTION OF CONFIDENTIAL INFORMATION

9.1 Upon the earlier of (i) the written request of the Disclosing Party at any time, or (ii) the expiry or termination of this Agreement, the Receiving Party shall, at the Disclosing Party's option, promptly return to the Disclosing Party or destroy (and certify in writing to such destruction) all Confidential Information in its possession or control, together with all copies, extracts, summaries and analyses thereof, in whatever form or medium.

9.2 Notwithstanding the foregoing, the Receiving Party may retain copies of Confidential Information solely (a) to the extent required by applicable law or by any regulatory or governmental authority, or (b) as part of routine, automated electronic backup procedures, provided that any such retained Confidential Information shall continue to be subject to the obligations of confidentiality under this Agreement.

10. DATA PROTECTION

10.1 To the extent that any Confidential Information includes "personal data" within the meaning of the Digital Personal Data Protection Act, 2023, or "sensitive personal data or information" within the meaning of the Information Technology Act, 2000 and the rules framed thereunder, each Party shall comply with its obligations under such legislation, including in relation to lawful processing, security safeguards, data breach notification, and the rights of data principals.

10.2 The Receiving Party shall not transfer any such personal data outside India except in accordance with applicable law and after obtaining the prior written consent of the Disclosing Party.

11. NON-SOLICITATION

11.1 During the Term of this Agreement and for a period of twelve (12) months thereafter, neither Party shall, directly or indirectly, solicit for employment or engagement any employee of the other Party with whom such Party came into contact in connection with the Purpose, without the prior written consent of the other Party; provided that this restriction shall not apply to (a) general solicitations not specifically targeted at such employees, or (b) responses to such general solicitations.

12. NON-CIRCUMVENTION

12.1 Each Party agrees that, during the Term of this Agreement and for a period of twenty-four (24) months thereafter, it shall not, directly or indirectly (whether through any Affiliate, Representative, agent, employee, sub-contractor, intermediary or any other person or entity), and whether for its own benefit or for the benefit of any third party:

(a) circumvent, bypass, avoid, or attempt to circumvent, bypass or avoid the other Party in respect of the Purpose, or in respect of any business opportunity, transaction, contract or relationship arising out of, or in connection with, the disclosure of Confidential Information or the introductions made under this Agreement;

(b) enter into, negotiate, solicit, pursue or consummate, directly or indirectly, any transaction, agreement, arrangement or business relationship with any customer, client, vendor, supplier, investor, lender, financier, partner, contractor, consultant, source or other third party (each, an "Introduced Party") introduced or made known to it by the other Party (whether by name, contact, identity or opportunity) in connection with the Purpose, without the prior written consent of the other Party and without the involvement of, or the payment of agreed consideration to, the other Party;

(c) use the Confidential Information or any introductions, contacts, leads, business opportunities or information obtained from or through the other Party to compete with, or to the detriment of, the other Party; or

(d) induce or attempt to induce any Introduced Party to terminate, modify, reduce or refrain from entering into any business relationship, transaction or arrangement with the other Party.

12.2 The Parties acknowledge that the introductions, contacts, sources, opportunities and Confidential Information shared under this Agreement constitute valuable proprietary assets of the disclosing Party, and that any circumvention thereof would cause substantial and irreparable harm.

12.3 In the event of any breach of this Clause 12, the breaching Party shall, without prejudice to any other remedies available to the non-breaching Party, account to and pay to the non-breaching Party an amount equal to the gross value or commission/consideration received or receivable from the circumvented transaction, in addition to any damages, costs and expenses suffered by the non-breaching Party.

12.4 This Clause 12 shall not apply to: (a) any Introduced Party with whom the receiving Party can demonstrate, by contemporaneous written records, a pre-existing business relationship prior to the introduction by the disclosing Party; or (b) any Introduced Party that the receiving Party can demonstrate it would have identified or come into contact with independently of this Agreement.

13. REMEDIES

12.1 The Parties acknowledge that any breach or threatened breach of this Agreement by the Receiving Party may cause irreparable harm to the Disclosing Party for which monetary damages alone may not be an adequate remedy.

12.2 Accordingly, in addition to any other remedies available at law or in equity (including damages under Sections 73 and 74 of the Indian Contract Act, 1872), the Disclosing Party shall be entitled to seek injunctive relief, specific performance and other equitable relief from any court of competent jurisdiction, without the necessity of proving actual damages or furnishing security.

14. INDEMNIFICATION

13.1 The Receiving Party shall indemnify, defend and hold harmless the Disclosing Party, its Affiliates and their respective directors, officers, employees and agents from and against any and all losses, damages, claims, costs and expenses (including reasonable attorneys' fees) arising out of or in connection with any breach by the Receiving Party or its Representatives of the obligations under this Agreement.

15. GOVERNING LAW AND DISPUTE RESOLUTION

15.1 This Agreement shall be governed by and construed in accordance with the laws of the Republic of India.

15.2 Any dispute, controversy or claim arising out of or relating to this Agreement, including any question regarding its existence, validity, interpretation, breach or termination, shall first be attempted to be resolved amicably by the Parties through good-faith negotiations within thirty (30) days of one Party giving written notice of the dispute to the other.

15.3 If the dispute is not resolved amicably within the said period, it shall be referred to and finally resolved by arbitration under the Arbitration and Conciliation Act, 1996 (as amended), by a sole arbitrator to be mutually appointed by the Parties. Failing agreement on the appointment of the sole arbitrator within thirty (30) days, the arbitrator shall be appointed in accordance with the said Act.

15.4 The seat and venue of arbitration shall be {{arbitration_city}}, India. The language of arbitration shall be English. The arbitral award shall be final and binding on the Parties.

15.5 Subject to Clause 15.3, the courts at {{jurisdiction_city}}, India shall have exclusive jurisdiction over all matters arising out of or in connection with this Agreement, including the grant of interim relief under Section 9 of the Arbitration and Conciliation Act, 1996.

16. NOTICES

15.1 All notices, requests, demands or other communications under this Agreement shall be in writing and shall be deemed duly given when delivered (a) personally, (b) by registered post / speed post with acknowledgement due, (c) by an internationally recognised courier service, or (d) by email (with confirmation of transmission), to the addresses of the Parties set out below or such other addresses as may be notified by either Party to the other from time to time:

If to the First Party:

Address: ____________________________

Attention: ____________________________

Email: ____________________________

If to the Second Party:

Address: ____________________________

Attention: ____________________________

Email: ____________________________

17. MISCELLANEOUS

17.1 Entire Agreement: This Agreement constitutes the entire agreement between the Parties with respect to the subject matter hereof and supersedes all prior or contemporaneous agreements, understandings, negotiations and discussions, whether oral or written.

17.2 Amendment: No amendment, modification or waiver of any provision of this Agreement shall be effective unless made in writing and signed by both Parties.

17.3 Severability: If any provision of this Agreement is held to be invalid, illegal or unenforceable by a court of competent jurisdiction, the validity, legality and enforceability of the remaining provisions shall not in any way be affected or impaired thereby, and the Parties shall negotiate in good faith to replace such provision with a valid and enforceable provision that achieves, to the greatest extent possible, the original intent of the Parties.

17.4 Waiver: No failure or delay by either Party in exercising any right, power or privilege under this Agreement shall operate as a waiver thereof, nor shall any single or partial exercise thereof preclude any other or further exercise thereof.

17.5 Assignment: Neither Party shall assign, transfer or sub-contract its rights or obligations under this Agreement without the prior written consent of the other Party, except to an Affiliate or in connection with a merger, acquisition or sale of substantially all of its assets.

17.6 No Partnership or Agency: Nothing in this Agreement shall be construed as creating any partnership, joint venture, agency, employment or fiduciary relationship between the Parties.

17.7 Counterparts and Electronic Execution: This Agreement may be executed in any number of counterparts (including by way of electronic signature in accordance with the Information Technology Act, 2000), each of which shall be deemed an original, and all of which together shall constitute one and the same instrument.

17.8 Stamp Duty: This Agreement shall be executed on non-judicial stamp paper of appropriate value as per the applicable stamp duty laws in the State of execution. The cost of stamp duty shall be borne by {{stamp_duty_bearer}}.



IN WITNESS WHEREOF, the Parties hereto have executed this Non-Disclosure Agreement on the day, month and year first hereinabove written.



For and on behalf of the First Party:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________

Place: _______________________________



Witness:

Name: _______________________________

Address: _______________________________

Signature: _______________________________



For and on behalf of the Second Party:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________

Place: _______________________________



Witness:

Name: _______________________________

Address: _______________________________

Signature: _______________________________`;

const NDA_VARIABLES = [
  "execution_place",
  "execution_day",
  "execution_month",
  "execution_year",
  "first_party_name",
  "first_party_address",
  "first_party_pan",
  "first_party_cin",
  "first_party_signatory",
  "second_party_name",
  "second_party_address",
  "second_party_pan",
  "second_party_cin",
  "second_party_signatory",
  "business_purpose",
  "agreement_term_years",
  "agreement_term_words",
  "survival_period_years",
  "survival_period_words",
  "arbitration_city",
  "jurisdiction_city",
  "stamp_duty_bearer",
];

// ---------------------------------------------------------------------------
// Employment Agreement
// ---------------------------------------------------------------------------

const EMPLOYMENT_TEXT = `EMPLOYMENT AGREEMENT

(Letter of Appointment cum Employment Contract)

[To be executed on Non-Judicial Stamp Paper of appropriate value as per the Stamp Act applicable in the relevant State of India]

This Employment Agreement ("Agreement") is made and executed at {{execution_place}} on this {{execution_day}} day of {{execution_month}}, {{execution_year}} ("Effective Date").



BY AND BETWEEN



{{company_name}}, a company incorporated under the Companies Act, 2013, having its registered office at {{company_address}}, PAN: {{company_pan}}, CIN: {{company_cin}}, represented by its authorised signatory {{company_signatory}} (hereinafter referred to as the "Company" / "Employer", which expression shall, unless repugnant to the context, be deemed to include its successors-in-interest, group companies, Affiliates and permitted assigns) of the ONE PART;



AND



{{employee_name}}, son/daughter of {{employee_father_name}}, aged {{employee_age}} years, residing at {{employee_address}}, holding PAN {{employee_pan}}, Aadhaar (last 4 digits) {{employee_aadhaar_last4}} (hereinafter referred to as the "Employee", which expression shall, unless repugnant to the context, be deemed to include his/her heirs, legal representatives, executors and administrators) of the OTHER PART.



The Company and the Employee are hereinafter individually referred to as a "Party" and collectively as the "Parties".

RECITALS

A. The Company is engaged in the business of {{company_business_description}}.

B. The Employee has represented to the Company that he/she possesses the requisite qualifications, skills, experience and competence to perform the duties of the position offered.

C. Relying on the Employee's representations, the Company has agreed to employ the Employee, and the Employee has agreed to accept such employment, on the terms and conditions set out in this Agreement.



NOW, THEREFORE, in consideration of the mutual covenants and promises set forth herein, the Parties hereby agree as follows:

1. POSITION, REPORTING AND DUTIES

1.1 The Company hereby appoints the Employee to the position of {{designation}} ("Position") in the {{department}} Department, with effect from {{date_of_joining}} ("Date of Joining"), and the Employee accepts such appointment.

1.2 The Employee shall report to {{reporting_manager}} or such other person as may be designated by the Company from time to time.

1.3 The Employee's duties and responsibilities are set out in Schedule I (Job Description). The Company reserves the right to modify, expand or alter the Employee's duties, role, designation, department, reporting line and responsibilities, in accordance with business requirements.

1.4 The Employee shall: (a) devote his/her full working time, attention, skill and ability exclusively to the business of the Company; (b) perform the duties faithfully, diligently and to the best of his/her ability; (c) comply with all lawful instructions, policies, codes and procedures of the Company (including the Code of Conduct, IT Policy, POSH Policy, Anti-Bribery Policy and Information Security Policy), as amended from time to time; and (d) act in the best interests of the Company at all times.

2. PLACE OF WORK; TRANSFER; HYBRID/REMOTE WORK

2.1 The Employee's initial place of work shall be {{work_location}}. The Company reserves the right to transfer the Employee to any of its offices, sites, branches, group companies, Affiliates, customer locations or projects, anywhere in India or abroad, on such terms as the Company may determine.

2.2 Where the Company permits the Employee to work from home or in a hybrid mode, the Employee shall comply with the Company's Work-From-Home / Hybrid Work Policy and shall maintain a safe, secure and confidential work environment.

3. PROBATION AND CONFIRMATION

3.1 The Employee shall be on probation for a period of {{probation_months}} ({{probation_months_words}}) months from the Date of Joining ("Probation Period"). The Company may, at its sole discretion, extend the Probation Period by a further period of up to {{probation_extension_months}} ({{probation_extension_months_words}}) months.

3.2 During the Probation Period, either Party may terminate this Agreement by giving {{probation_notice_days}} ({{probation_notice_days_words}}) days' prior written notice or salary in lieu thereof.

3.3 Upon successful completion of the Probation Period, the Employee's employment shall be confirmed by way of a written confirmation letter. Until such confirmation is issued in writing, the Employee shall be deemed to be on probation.

4. TERM

4.1 Subject to the provisions of this Agreement, the Employee's employment shall commence on the Date of Joining and shall continue until terminated in accordance with Clause 12 or until the Employee attains the age of superannuation, being {{superannuation_age}} ({{superannuation_age_words}}) years, whichever is earlier.

5. REMUNERATION

5.1 In consideration of the services rendered by the Employee, the Company shall pay the Employee an annual cost-to-company ("CTC") of \u20B9 {{annual_ctc_amount}} (Rupees {{annual_ctc_words}} only), payable in monthly instalments, in accordance with the salary structure set out in Schedule II (Compensation Structure).

5.2 The CTC shall be inclusive of all statutory contributions by the Company (such as employer's contribution to Provident Fund, Employees' State Insurance and Gratuity), allowances, perquisites and benefits.

5.3 Salary shall be paid in arrears on or before the {{salary_payment_date}} day of each month, by electronic transfer to the bank account designated by the Employee.

5.4 The Company shall be entitled to deduct from the Employee's salary: (a) tax at source under the Income-tax Act, 1961; (b) the Employee's contribution to Provident Fund, ESI, Professional Tax and any other statutory deductions; (c) recoveries on account of advances, loans, notice pay, damages, losses, or any other amount due from the Employee to the Company; and (d) any other lawful deductions.

5.5 The Employee's remuneration is strictly confidential and shall not be disclosed to any other employee or third party.

5.6 Performance bonus, increments and variable pay (if any) shall be at the sole discretion of the Company, based on the Employee's performance, the Company's performance and any applicable bonus/incentive plan, and shall not be deemed an entitlement.

6. STATUTORY BENEFITS

6.1 The Employee shall be entitled to statutory benefits in accordance with Applicable Law, including:

(a) Provident Fund under the Employees' Provident Funds and Miscellaneous Provisions Act, 1952;

(b) Employees' State Insurance under the Employees' State Insurance Act, 1948 (where applicable);

(c) Gratuity under the Payment of Gratuity Act, 1972, on completion of the qualifying period of service;

(d) Bonus under the Payment of Bonus Act, 1965 (where applicable);

(e) Maternity benefits under the Maternity Benefit Act, 1961 (as amended);

(f) Such other benefits as may be required under the Code on Wages, 2019, the Code on Social Security, 2020, the Industrial Relations Code, 2020 and the Occupational Safety, Health and Working Conditions Code, 2020, as and when notified.

6.2 The Employee shall promptly furnish all information and documents required for compliance with the above legislation.

7. WORKING HOURS, LEAVE AND HOLIDAYS

7.1 The Employee's normal working hours shall be {{daily_hours}} hours per day / {{weekly_hours}} hours per week, from {{work_start_time}} to {{work_end_time}}, on {{working_days}} days per week, with such breaks as may be permitted by Company policy and Applicable Law (including the applicable Shops & Establishments Act / Factories Act, 1948).

7.2 The Employee may be required to work beyond normal working hours, including on weekends and holidays, as required by business needs, and shall be compensated for such additional hours in accordance with Applicable Law, including applicable overtime provisions under the relevant Shops and Establishments Act or Factories Act, 1948.

7.3 The Employee shall be entitled to paid leave (including casual, sick, earned/privilege leave) and public holidays in accordance with the Company's Leave Policy and Applicable Law. Leave shall be availed only with the prior written approval of the reporting manager.

8. CONFIDENTIALITY

8.1 The Employee acknowledges that, in the course of his/her employment, he/she will have access to confidential and proprietary information of the Company and its clients, including trade secrets, technical know-how, business plans, financial information, customer and supplier data, software, source code, designs, processes, personnel information, and any other information not generally known to the public ("Confidential Information").

8.2 The Employee shall, both during the term of employment and at all times thereafter:

(a) hold all Confidential Information in strict confidence;

(b) not disclose, publish, communicate or make available any Confidential Information to any person, except to authorised personnel of the Company on a need-to-know basis;

(c) not use any Confidential Information for any purpose other than the proper performance of the Employee's duties; and

(d) take all reasonable steps to safeguard Confidential Information against unauthorised access, use, disclosure or loss.

8.3 Upon cessation of employment for any reason, the Employee shall promptly return to the Company all property of the Company, including documents, files, records, data, devices, access cards, keys, manuals and copies thereof, in any form.

9. INTELLECTUAL PROPERTY

9.1 All intellectual property, including inventions, discoveries, improvements, designs, software, source code, algorithms, processes, methodologies, copyrights, trademarks, trade secrets, know-how, reports, data and works of authorship ("IP"), created, conceived, developed, made, written or first reduced to practice by the Employee, whether alone or jointly with others, during the course of his/her employment, in connection with the business of the Company, or using the Company's resources, time or Confidential Information ("Work Product"), shall be the sole and exclusive property of the Company.

9.2 In accordance with Section 17 of the Copyright Act, 1957, all such Work Product shall be "work made in the course of employment", and the Company shall be the first owner of all rights therein. To the extent any rights do not vest automatically, the Employee hereby irrevocably and unconditionally assigns to the Company, free of any consideration over and above the salary paid hereunder, all right, title and interest in and to such Work Product, including all intellectual property rights therein, with effect from the date of creation.

9.3 The Employee shall promptly disclose all Work Product to the Company and shall execute all such documents and do all such acts as the Company may reasonably require to perfect or evidence the Company's ownership of such Work Product, including assisting in the filing and prosecution of patent, copyright, design or trademark applications.

9.4 The Employee waives all moral rights in the Work Product to the maximum extent permitted by law and shall not assert any such rights against the Company or its assignees or licensees.

9.5 The Employee represents that Schedule III lists all pre-existing inventions and intellectual property owned by the Employee prior to the Date of Joining ("Prior IP"), which shall not be deemed Work Product.

10. NON-COMPETE, NON-SOLICITATION AND EXCLUSIVITY

10.1 During the term of employment, the Employee shall not, directly or indirectly, engage in any other business, profession, trade, occupation or employment (whether for remuneration or otherwise), or accept any directorship, consultancy or advisory role, without the prior written consent of the Company.

10.2 During the term of employment and for a period of twelve (12) months thereafter, the Employee shall not, directly or indirectly, whether as a principal, partner, director, employee, consultant, agent or otherwise:

(a) solicit, induce or attempt to solicit or induce any employee, contractor or consultant of the Company to leave or terminate their engagement with the Company;

(b) solicit, divert, take away or accept business from any customer, client, prospect, vendor or supplier of the Company with whom the Employee had material dealings during the last twelve (12) months of his/her employment; or

(c) interfere with, disrupt or attempt to disrupt the relationship, contractual or otherwise, between the Company and any of its employees, customers, clients, vendors or suppliers.

10.3 The Employee acknowledges that the restrictions set out in this Clause 10 are reasonable and necessary to protect the legitimate business interests, goodwill and Confidential Information of the Company. The Parties acknowledge that under Section 27 of the Indian Contract Act, 1872, post-employment restrictions in restraint of trade are not enforceable; accordingly, the post-termination restrictions in Clause 10.2 shall be limited to non-solicitation and non-interference, and shall not restrict the Employee's right to take up alternative employment per se.

11. CONFLICT OF INTEREST AND OUTSIDE ACTIVITIES

11.1 The Employee shall not engage in any activity that constitutes, or may be perceived to constitute, a conflict of interest with the business of the Company.

11.2 The Employee shall promptly disclose in writing to the Company any actual, potential or perceived conflict of interest, including any financial interest in any customer, supplier, competitor or business partner of the Company.

11.3 The Employee shall not accept any gift, gratuity, commission, hospitality or favour from any customer, supplier or third party that may compromise, or be perceived to compromise, the Employee's objectivity or judgement, except in accordance with the Company's Gifts & Hospitality Policy.

12. TERMINATION

12.1 After confirmation of employment, either Party may terminate this Agreement, without assigning any reason, by giving the other Party {{notice_period_days}} ({{notice_period_words}}) days' prior written notice or by paying/forfeiting basic salary in lieu of such notice.

12.2 Notwithstanding Clause 12.1, the Company may terminate this Agreement forthwith, without notice or pay in lieu, in any of the following circumstances:

(a) wilful disobedience or insubordination;

(b) theft, fraud, dishonesty, embezzlement or misappropriation of the Company's property or that of its customers/employees;

(c) wilful damage to or loss of the Company's property;

(d) habitual absence without leave or absence without leave for more than {{awol_days}} ({{awol_days_words}}) consecutive days;

(e) habitual late attendance, negligence or unsatisfactory performance;

(f) breach of any provision of this Agreement, the Company's policies, or the Code of Conduct;

(g) conviction by a court of law for any offence involving moral turpitude;

(h) any act of sexual harassment as defined under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013, or any other act of harassment, discrimination or workplace misconduct;

(i) submission of false information, qualifications, experience or documents at the time of recruitment or during the course of employment;

(j) breach of confidentiality, intellectual property or non-solicitation obligations;

(k) unauthorised possession or consumption of intoxicants, narcotics or psychotropic substances at the workplace;

(l) any act involving violation of Anti-Bribery, Anti-Money Laundering or Insider Trading laws, or the Company's related policies;

(m) any other act of gross misconduct as defined in the Company's Standing Orders or disciplinary policy, or any other act prejudicial to the interest, reputation or business of the Company.

12.3 The Company may, at its discretion, in lieu of immediate termination, suspend the Employee with or without pay pending an inquiry, or initiate disciplinary proceedings in accordance with the principles of natural justice and applicable Standing Orders (where applicable).

12.4 The Company may also terminate the Employee's services on grounds of redundancy, restructuring, closure of business unit, or medical incapacity preventing the Employee from performing essential duties for a continuous period exceeding {{medical_incapacity_months}} ({{medical_incapacity_months_words}}) months, by giving notice/compensation in accordance with Applicable Law.

12.5 The Employee shall not, during the notice period, take up any other employment, engagement or assignment without the Company's prior written consent. The Company reserves the right to place the Employee on "garden leave" during all or part of the notice period.

12.6 Resignation by the Employee shall not be deemed accepted until acknowledged in writing by the Company. The Employee shall complete all assigned handover formalities to the satisfaction of the Company prior to relief.

12.7 Upon cessation of employment, the Employee shall be paid all dues including unpaid salary, encashment of accumulated leave (as per policy), and statutory dues, after deducting any amounts due from the Employee to the Company. The Company shall issue a relieving letter and experience certificate within a reasonable period, subject to satisfactory completion of exit formalities.

13. REPRESENTATIONS AND WARRANTIES OF THE EMPLOYEE

13.1 The Employee represents and warrants that:

(a) all information, declarations, qualifications, certificates and documents furnished to the Company are true, accurate and complete;

(b) he/she is not under any contractual or other legal obligation that would prevent or restrict the performance of duties under this Agreement;

(c) he/she is not bound by any non-compete, non-solicitation or confidentiality obligation to any previous employer that would be breached by the Employee's employment with the Company;

(d) he/she shall not bring to the Company, or use in the course of his/her employment, any confidential information or intellectual property of any previous employer or third party; and

(e) he/she shall promptly notify the Company of any change in his/her personal information, including address, marital status, bank details, dependents, qualifications and criminal record (if any).

13.2 Any misrepresentation, false statement or suppression of material fact discovered at any time during the course of employment shall be a ground for summary termination, without prejudice to any other rights of the Company.

14. POLICIES, CODE OF CONDUCT AND POSH

14.1 The Employee shall comply with all policies, rules, regulations, guidelines, codes and procedures of the Company, as amended from time to time, including but not limited to the Code of Conduct, Anti-Bribery & Anti-Corruption Policy, Insider Trading Policy, Information Security Policy, IT & Acceptable Use Policy, Whistleblower Policy, Leave Policy, Travel Policy, Social Media Policy and Equal Opportunity Policy.

14.2 The Company has constituted an Internal Committee under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013 ("POSH Act"). The Employee shall comply with the POSH Policy and shall not engage in any conduct that constitutes sexual harassment as defined under the POSH Act. Any complaint shall be addressed in accordance with the POSH Act and the Company's POSH Policy.

14.3 Policies do not form part of the contract of employment and may be amended, supplemented or withdrawn by the Company at its discretion.

15. DATA PROTECTION AND BACKGROUND VERIFICATION

15.1 The Employee consents to the collection, processing, storage, transfer and use of his/her personal data (including sensitive personal data such as Aadhaar, PAN, bank details, health and biometric information) by the Company and its authorised service providers, for purposes connected with the employment, payroll, statutory compliance, performance management, security and audit, in accordance with the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.

15.2 The Employee's appointment is subject to satisfactory background verification, including verification of identity, address, education, prior employment, criminal record and reference checks. The Company reserves the right to terminate this Agreement forthwith if the verification reveals any adverse finding or discrepancy.

16. RETURN OF PROPERTY

16.1 Upon cessation of employment for any reason, or at any earlier time on the Company's request, the Employee shall promptly return to the Company all property of the Company in his/her possession or control, including (without limitation) laptops, mobile phones, SIM cards, access cards, identity cards, keys, documents, files, software, data, equipment, manuals, credit cards and any other items, in good working condition (subject to normal wear and tear). The Employee shall not retain any copies in any form.

17. INDEMNIFICATION

17.1 The Employee shall indemnify and hold the Company harmless from and against any and all losses, damages, claims, costs and expenses (including reasonable legal fees) suffered or incurred by the Company as a result of: (a) any breach of this Agreement by the Employee; (b) any wilful misconduct, gross negligence, fraud or dishonesty of the Employee; or (c) any act or omission of the Employee in violation of Applicable Law.

18. GOVERNING LAW AND DISPUTE RESOLUTION

18.1 This Agreement shall be governed by and construed in accordance with the laws of the Republic of India.

18.2 The Parties shall first attempt to resolve any dispute amicably through good-faith discussions within thirty (30) days of written notice.

18.3 Any dispute, controversy or claim arising out of or in connection with this Agreement that is not resolved amicably shall, subject to Applicable Law (including the Industrial Disputes Act, 1947 and the Industrial Relations Code, 2020, where applicable to the Employee), be referred to arbitration under the Arbitration and Conciliation Act, 1996, by a sole arbitrator mutually appointed by the Parties (or, failing agreement within thirty (30) days, appointed in accordance with the said Act). The seat and venue of arbitration shall be {{arbitration_city}}, India. The language shall be English. The award shall be final and binding.

18.4 Subject to Clause 18.3, the courts at {{jurisdiction_city}}, India shall have exclusive jurisdiction.

19. NOTICES

19.1 All notices shall be in writing and shall be delivered personally, by registered/speed post AD, by courier, or by email (with confirmation of transmission), to the addresses set out in this Agreement or as updated in writing.

19.2 Any notice to the Employee may also be served at his/her last known residential address as per the Company's records, and shall be deemed validly served.

20. MISCELLANEOUS

20.1 Entire Agreement: This Agreement, together with the Schedules and the Company's policies (as in force from time to time), constitutes the entire understanding between the Parties and supersedes all prior offers, letters, understandings and negotiations.

20.2 Amendment: Any amendment to this Agreement shall be in writing and signed by both Parties. The Company may, however, unilaterally amend its policies, salary structure and benefits in accordance with business requirements and Applicable Law.

20.3 Severability: If any provision is held invalid or unenforceable, the remaining provisions shall continue in full force.

20.4 Waiver: No failure or delay in exercising any right shall constitute a waiver.

20.5 Assignment: The Employee shall not assign any rights or obligations under this Agreement. The Company may assign this Agreement to any Affiliate, group company or successor.

20.6 Survival: The provisions relating to confidentiality, intellectual property, non-solicitation, return of property, indemnity and dispute resolution shall survive termination.

20.7 Counterparts and Electronic Execution: This Agreement may be executed in counterparts (including by electronic signature under the Information Technology Act, 2000), each of which shall be deemed an original.

20.8 Stamp Duty: Stamp duty on this Agreement, if any, shall be borne by the Company.



IN WITNESS WHEREOF, the Parties have executed this Employment Agreement on the day, month and year first hereinabove written.



For and on behalf of the Company:



_______________________________

Authorised Signatory

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



Accepted and agreed by the Employee:



_______________________________

Signature of the Employee

Name: _______________________________

Date: _______________________________  Place: _______________________________



Witness:

Name: _______________________________  Address: _______________________________

Signature: _______________________________

SCHEDULE I \u2014 JOB DESCRIPTION

Position / Designation: {{schedule_designation}}

Department: {{schedule_department}}

Reporting To: {{schedule_reporting_manager}}

Grade / Band: {{schedule_grade_band}}

Key Responsibilities:

1. ____________________________________

2. ____________________________________

3. ____________________________________

4. ____________________________________

5. ____________________________________

Key Performance Indicators (KPIs): ____________________________________

SCHEDULE II \u2014 COMPENSATION STRUCTURE

Annual Cost-to-Company (CTC): \u20B9 {{annual_ctc_amount}} per annum



Component

Monthly (\u20B9)

Annual (\u20B9)

Basic Salary\t\t

House Rent Allowance (HRA)\t\t

Special Allowance\t\t

Conveyance / Transport Allowance\t\t

Medical / LTA / Other Allowances\t\t

Employer's PF Contribution\t\t

Gratuity (provision)\t\t

Performance Bonus / Variable Pay\t\t

Total CTC\t\t



Statutory Deductions (from Employee): Employee's PF contribution, Professional Tax, Income Tax (TDS), and any other applicable deductions.

SCHEDULE III \u2014 PRIOR INVENTIONS / EXISTING IP

List of inventions, works, or intellectual property owned by the Employee prior to the Date of Joining (which shall not be deemed Work Product under this Agreement):

1. ____________________________________

2. ____________________________________

3. ____________________________________



[If none, write "NIL" and sign below.]



Signature of Employee: _______________________________  Date: ______________`;

const EMPLOYMENT_VARIABLES = [
  "execution_place",
  "execution_day",
  "execution_month",
  "execution_year",
  "company_name",
  "company_address",
  "company_pan",
  "company_cin",
  "company_signatory",
  "employee_name",
  "employee_father_name",
  "employee_age",
  "employee_address",
  "employee_pan",
  "employee_aadhaar_last4",
  "company_business_description",
  "designation",
  "department",
  "date_of_joining",
  "reporting_manager",
  "work_location",
  "probation_months",
  "probation_months_words",
  "probation_extension_months",
  "probation_extension_months_words",
  "probation_notice_days",
  "probation_notice_days_words",
  "superannuation_age",
  "superannuation_age_words",
  "annual_ctc_amount",
  "annual_ctc_words",
  "salary_payment_date",
  "daily_hours",
  "weekly_hours",
  "work_start_time",
  "work_end_time",
  "working_days",
  "notice_period_days",
  "notice_period_words",
  "awol_days",
  "awol_days_words",
  "medical_incapacity_months",
  "medical_incapacity_months_words",
  "arbitration_city",
  "jurisdiction_city",
  "schedule_designation",
  "schedule_department",
  "schedule_reporting_manager",
  "schedule_grade_band",
];

// ---------------------------------------------------------------------------
// Vendor Agreement
// ---------------------------------------------------------------------------

const VENDOR_TEXT = `VENDOR AGREEMENT

(Supply of Goods and/or Services)

[To be executed on Non-Judicial Stamp Paper of appropriate value as per the Stamp Act applicable in the relevant State of India]

This Vendor Agreement ("Agreement") is made and executed at {{execution_place}} on this {{execution_day}} day of {{execution_month}}, {{execution_year}} ("Effective Date").



BY AND BETWEEN



{{company_name}}, a company incorporated under the Companies Act, 2013, having its registered office at {{company_address}}, PAN: {{company_pan}}, CIN: {{company_cin}}, GSTIN: {{company_gstin}}, represented by its authorised signatory {{company_signatory}} (hereinafter referred to as the "Company" / "Purchaser", which expression shall, unless repugnant to the context, be deemed to include its successors and permitted assigns) of the ONE PART;



AND



{{vendor_name}}, a company / partnership firm / LLP / sole proprietorship / individual, having its registered office / principal place of business at {{vendor_address}}, PAN: {{vendor_pan}}, CIN/LLPIN: {{vendor_cin}}, GSTIN: {{vendor_gstin}}, MSME Udyam Registration No. (if applicable): {{vendor_msme_no}}, represented by its authorised signatory {{vendor_signatory}} (hereinafter referred to as the "Vendor", which expression shall, unless repugnant to the context, be deemed to include its successors and permitted assigns) of the OTHER PART.



The Company and the Vendor are hereinafter individually referred to as a "Party" and collectively as the "Parties".

RECITALS

A. The Company is engaged in the business of {{company_business_description}}.

B. The Vendor represents that it is engaged in the business of supplying {{vendor_supply_description}} and possesses the necessary skill, expertise, infrastructure, licences, registrations and resources to supply the Goods and/or render the Services described in Schedule I.

C. Relying on the Vendor's representations, the Company has agreed to engage the Vendor, and the Vendor has agreed to be engaged by the Company, on the terms and conditions set out in this Agreement.



NOW, THEREFORE, in consideration of the mutual covenants and promises set forth herein, the Parties hereby agree as follows:

1. DEFINITIONS AND INTERPRETATION

1.1 In this Agreement, unless the context otherwise requires:

(a) "Applicable Law" means all statutes, enactments, acts, laws, ordinances, rules, bye-laws, regulations, notifications, guidelines, policies, directions, directives and orders of any governmental authority, statutory authority, court, tribunal, board or recognised stock exchange in India, as may be in force from time to time.

(b) "Deliverables" / "Goods" / "Services" mean the goods to be supplied and/or services to be rendered by the Vendor as described in Schedule I (Scope of Work).

(c) "Purchase Order" or "PO" means a written order issued by the Company (in physical or electronic form) for the supply of Goods or Services under this Agreement.

(d) "Fees" means the consideration payable by the Company to the Vendor as set out in Schedule II (Commercials).

(e) "Confidential Information" means all non-public information disclosed by one Party to the other in connection with this Agreement, in any form.

1.2 Headings are for convenience only. References to statutes include any modification or re-enactment. "Including" means "including without limitation".

2. SCOPE OF WORK

2.1 The Vendor shall supply the Goods and/or render the Services described in Schedule I, in accordance with the specifications, quantities, timelines, milestones and acceptance criteria set out therein and in any Purchase Order issued by the Company.

2.2 In the event of any conflict between this Agreement, a Purchase Order and any Schedule, the order of precedence shall be: (i) this Agreement, (ii) the relevant Schedule, and (iii) the Purchase Order, unless the Purchase Order expressly references and overrides a specific clause of this Agreement.

2.3 Any change in the scope, specifications or timelines shall be effected only through a written change order signed by authorised representatives of both Parties.

3. TERM

3.1 This Agreement shall commence on the Effective Date and shall remain in force for a period of {{agreement_term_years}} ({{agreement_term_words}}) years ("Initial Term"), unless earlier terminated in accordance with Clause 14.

3.2 The Agreement may be renewed for further terms of {{renewal_term_years}} ({{renewal_term_words}}) year(s) each on mutually agreed terms, by way of a written addendum signed by both Parties ("Renewal Term"). The Initial Term and any Renewal Term are collectively referred to as the "Term".

4. DELIVERY, INSPECTION AND ACCEPTANCE

4.1 Time shall be of the essence in respect of all delivery dates and milestones specified in Schedule I or any Purchase Order.

4.2 The Vendor shall deliver the Goods/Services at the location(s) specified in the Purchase Order. Risk and title in the Goods shall pass to the Company upon acceptance in accordance with Clause 4.4 (subject to Clause 4.3).

4.3 Notwithstanding passage of title, risk of loss in transit shall be borne by the Vendor unless the delivery is on Ex-Works (EXW) terms expressly agreed in writing.

4.4 The Company shall have a period of {{inspection_days}} ({{inspection_days_words}}) days from the date of delivery ("Inspection Period") to inspect the Goods/Deliverables and confirm conformity with the agreed specifications. Acceptance shall be deemed to have occurred only upon the Company issuing a written acceptance certificate, or upon expiry of the Inspection Period without rejection.

4.5 The Company may reject any Goods/Deliverables that do not conform to the agreed specifications, are defective, or are short-supplied. The Vendor shall, at its own cost and risk, replace, repair or re-perform such Goods/Services within {{rectification_days}} ({{rectification_days_words}}) days, failing which the Company may procure the same from alternative sources at the Vendor's cost ("risk purchase"), and recover the cost difference and incidental expenses from the Vendor.

5. FEES, INVOICING AND PAYMENT

5.1 In consideration of the Goods/Services, the Company shall pay the Vendor the Fees set out in Schedule II.

5.2 The Vendor shall raise tax invoices in compliance with the Central Goods and Services Tax Act, 2017, the relevant State GST Act and the Integrated Goods and Services Tax Act, 2017, clearly mentioning its GSTIN, HSN/SAC codes, place of supply, applicable tax rates and the Company's GSTIN.

5.3 Subject to acceptance under Clause 4 and receipt of a valid invoice, the Company shall pay the Fees within {{payment_days}} ({{payment_days_words}}) days from the date of receipt of such invoice ("Credit Period"), by electronic transfer to the bank account notified by the Vendor.

5.4 Where the Vendor is a Micro or Small Enterprise registered under the Micro, Small and Medium Enterprises Development Act, 2006 ("MSMED Act"), the Credit Period shall not exceed forty-five (45) days, and any delay in payment shall attract interest in accordance with Section 16 of the MSMED Act.

5.5 The Company shall be entitled to deduct tax at source (TDS) as required under the Income-tax Act, 1961, and to deduct tax collected at source (TCS) where applicable. The Company shall issue Form 16A / TDS certificates within statutory timelines.

5.6 The Company shall be entitled to set off any amount due from the Vendor against any amount payable to the Vendor under this Agreement or any other agreement between the Parties.

5.7 All Fees are exclusive of GST, which shall be charged at the applicable rate. The Vendor shall be solely responsible for filing its returns and depositing GST with the appropriate authorities, and for ensuring that the Company is able to claim input tax credit. If the Company is denied input tax credit due to any default of the Vendor, the Vendor shall reimburse such denied credit along with any interest and penalty.

6. REPRESENTATIONS AND WARRANTIES OF THE VENDOR

6.1 The Vendor represents and warrants that:

(a) it is duly incorporated/registered and validly existing under Applicable Law, and has full power and authority to enter into and perform this Agreement;

(b) the execution and performance of this Agreement does not violate any law, contract or obligation binding on it;

(c) it holds all licences, permits, registrations and approvals (including under labour, environmental, factories, shops & establishments, GST and other applicable laws) required to perform its obligations;

(d) the Goods/Services shall conform to the agreed specifications, shall be of merchantable quality, shall be fit for the purpose intended, and shall be free from defects in design, material and workmanship for a warranty period of {{warranty_months}} ({{warranty_months_words}}) months from the date of acceptance ("Warranty Period");

(e) the Goods/Services shall not infringe the intellectual property rights of any third party;

(f) it shall comply with all Applicable Law, including the Factories Act, 1948, the Contract Labour (Regulation and Abolition) Act, 1970, the Employees' Provident Funds and Miscellaneous Provisions Act, 1952, the Employees' State Insurance Act, 1948, the Code on Wages, 2019, the Industrial Disputes Act, 1947, and applicable environmental laws;

(g) it has not engaged and shall not engage any child labour, forced labour or bonded labour;

(h) it shall comply with the Prevention of Corruption Act, 1988 and the Prevention of Money Laundering Act, 2002, and shall not offer, give or receive any bribe, kickback or other improper inducement; and

(i) it shall comply with the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.

6.2 During the Warranty Period, the Vendor shall, at its own cost, repair or replace any defective Goods or re-perform any deficient Services.

7. INTELLECTUAL PROPERTY RIGHTS

7.1 Each Party shall retain ownership of all intellectual property owned or developed by it independently of this Agreement ("Background IP").

7.2 All intellectual property rights in any deliverable, work product, design, drawing, software, report, data or document created or developed by the Vendor specifically for the Company under this Agreement ("Foreground IP" / "Work Product") shall vest exclusively in the Company upon creation, on a "work-for-hire" basis under Section 17 of the Copyright Act, 1957. To the extent any rights do not so vest automatically, the Vendor hereby irrevocably assigns all such rights to the Company, free of any encumbrance, with effect from the date of creation.

7.3 The Vendor grants to the Company a perpetual, irrevocable, worldwide, royalty-free, non-exclusive licence (with the right to sub-licence) to use any Background IP of the Vendor incorporated into the Work Product, to the extent necessary for the Company to use the Work Product.

7.4 The Vendor shall not use the name, logo, trademark or branding of the Company in any publicity, marketing or reference without the prior written consent of the Company.

8. CONFIDENTIALITY

8.1 Each Party shall hold all Confidential Information of the other Party in strict confidence and shall not disclose or use such Confidential Information except for the performance of its obligations under this Agreement.

8.2 The obligations of confidentiality shall not apply to information that is in the public domain, lawfully received from a third party without restriction, independently developed without reference to the Confidential Information, or required to be disclosed by Applicable Law or by an order of a court or regulatory authority.

8.3 The obligations under this Clause 8 shall survive termination of this Agreement for a period of {{confidentiality_survival_years}} ({{confidentiality_survival_words}}) years.

9. DATA PROTECTION AND INFORMATION SECURITY

9.1 The Vendor shall comply with the Information Technology Act, 2000 and the rules framed thereunder (including the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011) and the Digital Personal Data Protection Act, 2023 ("DPDPA"), in respect of any personal data or sensitive personal data or information accessed, collected, processed, stored or transmitted in the course of providing the Services.

9.2 Where the Vendor processes personal data on behalf of the Company, it shall act as a "Data Processor" and the Company shall be the "Data Fiduciary" within the meaning of the DPDPA. The Vendor shall: (a) process such data only on documented instructions from the Company; (b) implement appropriate technical and organisational security safeguards; (c) not engage any sub-processor without the Company's prior written consent; (d) assist the Company in responding to data principal requests; (e) notify the Company of any personal data breach within twenty-four (24) hours of becoming aware; and (f) on termination, delete or return all such data as instructed by the Company.

9.3 The Vendor shall not transfer any personal data outside India except in accordance with Applicable Law and with the prior written consent of the Company.

10. INSURANCE

10.1 The Vendor shall, at its own cost, maintain and keep in force during the Term, insurance policies of adequate value covering: (a) workmen's compensation in accordance with the Employees' Compensation Act, 1923; (b) commercial general liability and public liability; (c) professional indemnity / errors and omissions cover of not less than \u20B9 50,00,000 (Rupees Fifty Lakhs) or the total contract value under this Agreement, whichever is higher (the Parties may mutually agree a higher limit in Schedule I based on the nature and value of the contract); (d) cyber liability cover of not less than \u20B9 50,00,000 (Rupees Fifty Lakhs) (where applicable); and (e) such other insurances as may be required under Applicable Law or specified in Schedule I.

10.2 The Vendor shall furnish copies of insurance certificates to the Company on demand and shall ensure timely renewal.

11. INDEMNIFICATION

11.1 The Vendor shall indemnify, defend and hold harmless the Company, its Affiliates and their respective directors, officers, employees and agents from and against any and all losses, damages, claims, actions, costs and expenses (including reasonable attorneys' fees) arising out of or in connection with: (a) any breach of this Agreement by the Vendor (including breach of any representation or warranty); (b) any defect in the Goods or deficiency in the Services; (c) any infringement or alleged infringement of third-party intellectual property rights; (d) any non-compliance with Applicable Law (including labour, tax, environmental and data protection laws) by the Vendor or its personnel; (e) any death, bodily injury or damage to property caused by the Vendor or its personnel; and (f) any claim by any employee, agent or sub-contractor of the Vendor against the Company.

11.2 The Company's indemnification shall be limited to claims arising directly from the Company's wilful misconduct or gross negligence.

12. LIMITATION OF LIABILITY

12.1 Except for liability arising from (a) breach of confidentiality, (b) infringement of intellectual property, (c) indemnification obligations, (d) breach of data protection obligations, (e) gross negligence, fraud or wilful misconduct, and (f) liability that cannot be limited under Applicable Law, the aggregate liability of either Party under this Agreement shall not exceed an amount equal to the total Fees paid or payable by the Company to the Vendor under this Agreement during the twelve (12) months preceding the event giving rise to the claim.

12.2 Neither Party shall be liable for any indirect, incidental, special, consequential or punitive damages, or for loss of profits, revenue, goodwill or data, except in cases falling within the carve-outs in Clause 12.1.

13. INDEPENDENT CONTRACTOR; PERSONNEL; SUB-CONTRACTING

13.1 The Vendor shall perform its obligations as an independent contractor. Nothing in this Agreement shall be construed as creating any partnership, joint venture, employer-employee, principal-agent or fiduciary relationship between the Parties.

13.2 The Vendor shall be solely responsible for the wages, salaries, statutory contributions (including PF, ESI, gratuity, bonus), benefits, taxes, insurance, discipline and conduct of its personnel deployed for the performance of this Agreement. Such personnel shall not, under any circumstances, be deemed employees of the Company.

13.3 The Vendor shall not sub-contract or assign any of its obligations under this Agreement without the prior written consent of the Company. Any such sub-contracting shall not relieve the Vendor of its obligations under this Agreement, and the Vendor shall remain primarily liable for all acts and omissions of its sub-contractors.

14. TERMINATION

14.1 The Company may terminate this Agreement for convenience by giving the Vendor not less than thirty (30) days' prior written notice.

14.2 Either Party may terminate this Agreement forthwith by written notice to the other Party if: (a) the other Party commits a material breach which is incapable of remedy or, if capable of remedy, is not remedied within thirty (30) days of receipt of written notice; (b) the other Party becomes insolvent, files for bankruptcy or has a winding-up petition admitted, or proceedings are initiated against it under the Insolvency and Bankruptcy Code, 2016; (c) the other Party undergoes a change of control without prior written consent; or (d) the other Party is convicted of any offence involving moral turpitude or violation of anti-bribery laws.

14.3 Consequences of termination: (a) the Vendor shall immediately stop work, deliver all Work Product and Confidential Information to the Company, and provide reasonable transition assistance; (b) the Company shall pay for Goods/Services accepted prior to termination; (c) Clauses on confidentiality, intellectual property, indemnity, limitation of liability, dispute resolution and any other clauses which by their nature are intended to survive shall survive termination.

15. FORCE MAJEURE

15.1 Neither Party shall be liable for any failure or delay in performance (other than payment obligations) due to causes beyond its reasonable control, including acts of God, war, terrorism, riots, epidemics, pandemics, fire, flood, earthquake, governmental action or change in law ("Force Majeure").

15.2 The affected Party shall promptly notify the other Party in writing and shall use reasonable efforts to mitigate the impact. If the Force Majeure event continues for a period exceeding sixty (60) days, either Party may terminate this Agreement by written notice without liability.

16. ANTI-BRIBERY AND COMPLIANCE

16.1 The Vendor warrants that it has not, and shall not, directly or indirectly, offer, give, promise or authorise any bribe, kickback, facilitation payment or other improper benefit to any government official, public servant or any other person in connection with this Agreement.

16.2 The Vendor shall comply with the Prevention of Corruption Act, 1988 and the Prevention of Money Laundering Act, 2002.

16.3 The Company shall have the right to audit the Vendor's books and records relating to this Agreement on reasonable prior notice, to verify compliance with this Clause.

17. AUDIT RIGHTS

17.1 The Company or its appointed auditors shall have the right, on reasonable prior written notice and during normal business hours, to audit the Vendor's records, premises, processes and systems relating to the performance of this Agreement, including for verification of invoices, statutory compliance, data security and quality.

17.2 The Vendor shall provide reasonable cooperation. Any non-compliance discovered shall be remedied by the Vendor within the timelines specified by the Company.

18. NON-SOLICITATION

18.1 During the Term and for a period of twelve (12) months thereafter, neither Party shall, directly or indirectly, solicit for employment or engagement any employee of the other Party with whom it came into contact in connection with this Agreement, without the prior written consent of the other Party. This restriction shall not apply to general public solicitations or responses thereto.

19. GOVERNING LAW AND DISPUTE RESOLUTION

19.1 This Agreement shall be governed by and construed in accordance with the laws of the Republic of India.

19.2 The Parties shall first attempt to resolve any dispute amicably through good-faith negotiations within thirty (30) days of written notice of the dispute.

19.3 If the dispute is not resolved within the said period, it shall be referred to arbitration under the Arbitration and Conciliation Act, 1996, by a sole arbitrator mutually appointed by the Parties (or, failing agreement within thirty (30) days, appointed in accordance with the said Act). The seat and venue of arbitration shall be {{arbitration_city}}, India. The language shall be English. The award shall be final and binding.

19.4 Subject to Clause 19.3, the courts at {{jurisdiction_city}}, India shall have exclusive jurisdiction, including for interim relief under Section 9 of the said Act.

20. NOTICES

20.1 All notices shall be in writing and delivered personally, by registered/speed post AD, by courier, or by email (with confirmation), to the addresses set out below or as notified in writing:

If to the Company:

Address: ____________  Attention: ____________  Email: ____________

If to the Vendor:

Address: ____________  Attention: ____________  Email: ____________

21. MISCELLANEOUS

21.1 Entire Agreement: This Agreement, together with its Schedules, constitutes the entire agreement between the Parties and supersedes all prior discussions, correspondence and understandings.

21.2 Amendment: Any amendment shall be in writing and signed by both Parties.

21.3 Severability: If any provision is held invalid or unenforceable, the remaining provisions shall continue in full force.

21.4 Waiver: No failure or delay in exercising any right shall constitute a waiver.

21.5 Assignment: The Vendor shall not assign this Agreement without the Company's prior written consent. The Company may assign to its Affiliate or successor.

21.6 Counterparts and Electronic Execution: This Agreement may be executed in counterparts (including by electronic signature under the Information Technology Act, 2000), each of which shall be deemed an original.

21.7 Stamp Duty: Stamp duty payable on this Agreement shall be borne by [the Vendor / equally by the Parties].

21.8 No Third-Party Beneficiaries: Save as expressly provided, this Agreement does not confer any rights on any person who is not a Party.



IN WITNESS WHEREOF, the Parties have executed this Vendor Agreement on the day, month and year first hereinabove written.



For and on behalf of the Company:



_______________________________

Authorised Signatory

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



Witness:

Name: _______________________________  Signature: _______________________________



For and on behalf of the Vendor:



_______________________________

Authorised Signatory

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



Witness:

Name: _______________________________  Signature: _______________________________

SCHEDULE I \u2014 SCOPE OF WORK

1. Description of Goods / Services: ____________________________________

2. Detailed Specifications / Technical Requirements: ____________________________________

3. Quantity / Volume: ____________________________________

4. Delivery Location(s): ____________________________________

5. Delivery Schedule / Milestones:

S. No.\tMilestone / Deliverable\tDue Date\t% of Fees

1\t\t\t

2\t\t\t

3\t\t\t

4\t\t\t



6. Acceptance Criteria: ____________________________________

7. Service Levels / KPIs (if applicable): ____________________________________

8. Service Credits / Penalties for SLA breach: ____________________________________

9. Reporting Requirements: ____________________________________

10. Key Personnel of Vendor: ____________________________________

SCHEDULE II \u2014 COMMERCIALS

1. Pricing Model: [Fixed Price / Time & Material / Per Unit / Retainer]

2. Fees / Rates:

S. No.\tItem / Description\tUnit\tRate (\u20B9)

1\t\t\t

2\t\t\t

3\t\t\t

4\t\t\t



3. Taxes: GST and other applicable taxes shall be charged extra at the prevailing rates.

4. Payment Terms: Within {{payment_days}} ({{payment_days_words}}) days from date of receipt of valid invoice, subject to acceptance.

5. Mode of Payment: NEFT / RTGS to bank account: A/c No. {{vendor_bank_account}} IFSC: {{vendor_bank_ifsc}} Bank: {{vendor_bank_name}}

6. Price Escalation: [Not applicable / As mutually agreed annually / Linked to WPI]

7. Liquidated Damages for Delay: ____% of the value of delayed Goods/Services per week of delay, subject to a maximum of {{ld_cap_percentage}}% of the total Fees.

SCHEDULE III \u2014 SERVICE LEVEL AGREEMENT (SLA)

[Insert SLA metrics, measurement methodology, reporting frequency, service credits, escalation matrix and remedies.]

SCHEDULE IV \u2014 KEY PERSONNEL & ESCALATION MATRIX

Level\tName (Company)\tName (Vendor)\tEmail\tPhone

L1\t\t\t\t

L2\t\t\t\t

L3`;

const VENDOR_VARIABLES = [
  "execution_place",
  "execution_day",
  "execution_month",
  "execution_year",
  "company_name",
  "company_address",
  "company_pan",
  "company_cin",
  "company_gstin",
  "company_signatory",
  "vendor_name",
  "vendor_address",
  "vendor_pan",
  "vendor_cin",
  "vendor_gstin",
  "vendor_msme_no",
  "vendor_signatory",
  "company_business_description",
  "vendor_supply_description",
  "agreement_term_years",
  "agreement_term_words",
  "renewal_term_years",
  "renewal_term_words",
  "inspection_days",
  "inspection_days_words",
  "rectification_days",
  "rectification_days_words",
  "payment_days",
  "payment_days_words",
  "warranty_months",
  "warranty_months_words",
  "confidentiality_survival_years",
  "confidentiality_survival_words",
  "arbitration_city",
  "jurisdiction_city",
  "vendor_bank_account",
  "vendor_bank_ifsc",
  "vendor_bank_name",
  "ld_cap_percentage",
];

// ---------------------------------------------------------------------------
// Retainer Agreement
// ---------------------------------------------------------------------------

const RETAINER_TEXT = `RETAINER AGREEMENT

(Engagement of Professional / Consulting Services on a Retainership Basis)

This Retainer Agreement ("Agreement") is made and executed at {{execution_place}} on this {{execution_day}} day of {{execution_month}}, {{execution_year}} ("Effective Date").



BY AND BETWEEN



{{client_name}}, {{client_entity_type}}, having its registered office / principal place of business at {{client_address}}, PAN: {{client_pan}}, CIN/LLPIN: {{client_cin}}, GSTIN: {{client_gstin}}, represented by its authorised signatory {{client_signatory}} (hereinafter referred to as the "Client", which expression shall, unless repugnant to the context, be deemed to include its successors-in-interest and permitted assigns) of the ONE PART;



AND



{{retainer_name}}, {{retainer_entity_type}}, having its registered office / principal place of business / residence at {{retainer_address}}, PAN: {{retainer_pan}}, CIN/LLPIN: {{retainer_cin}}, GSTIN: {{retainer_gstin}}, MSME Udyam Registration No. (if applicable): {{retainer_msme_no}}, professional registration / membership No. (if applicable): {{retainer_professional_reg_no}} (hereinafter referred to as the "Retainer" / "Consultant", which expression shall, unless repugnant to the context, be deemed to include its successors-in-interest and permitted assigns) of the OTHER PART.



The Client and the Retainer are hereinafter individually referred to as a "Party" and collectively as the "Parties".

RECITALS

A. The Client is engaged in the business of {{client_business_description}} and requires ongoing professional / consulting / advisory services in the field of {{retainer_services_field}} (the "Retainer Services").

B. The Retainer represents that he/she/it possesses the requisite qualifications, expertise, experience, professional registrations and infrastructure to render the Retainer Services.

C. Relying on such representations, the Client has agreed to engage the Retainer on a retainership basis, and the Retainer has agreed to accept such engagement, on the terms and conditions set out in this Agreement.



NOW, THEREFORE, in consideration of the mutual covenants set forth herein, the Parties hereby agree as follows:

1. ENGAGEMENT AND SCOPE OF SERVICES

1.1 The Client hereby engages the Retainer, on a non-exclusive basis, to render the Retainer Services described in Schedule I ("Scope of Services"), and the Retainer accepts such engagement, on the terms and conditions set out herein.

1.2 The Retainer shall render the Retainer Services personally and shall devote such time, skill, attention and effort as may reasonably be required for proper performance of the Retainer Services.

1.3 The engagement is on a retainership basis. The Retainer shall be available to the Client during normal business hours on all working days, and at such other times as may be reasonably required, for advice, consultation and execution of the Retainer Services.

1.4 The Scope of Services may be amended, expanded or modified from time to time by mutual written agreement of the Parties. Any work falling outside the Scope of Services shall be deemed "Additional Services" and shall be charged separately in accordance with Clause 4.4.

1.5 Unless expressly agreed in writing, the Retainer's obligations under this Agreement are obligations of means (best-efforts) and not of result; the Retainer does not guarantee any particular outcome from the Retainer Services.

2. TERM AND RENEWAL

2.1 This Agreement shall commence on the Effective Date and shall remain in force for an initial period of {{initial_term}} ({{initial_term_words}}) months/years ("Initial Term"), unless earlier terminated in accordance with Clause 10.

2.2 The Agreement shall thereafter automatically renew for successive periods of {{renewal_term}} ({{renewal_term_words}}) months/years each ("Renewal Term"), unless either Party gives written notice of non-renewal at least {{non_renewal_notice_days}} ({{non_renewal_notice_days_words}}) days prior to the expiry of the then-current Term. The Initial Term and any Renewal Terms are collectively referred to as the "Term".

3. INDEPENDENT CONTRACTOR STATUS

3.1 The Retainer shall render the Retainer Services as an independent professional / contractor and not as an employee, partner, agent or joint-venturer of the Client. Nothing in this Agreement shall be construed as creating any employer-employee, partnership, joint venture, agency or fiduciary relationship between the Parties.

3.2 The Retainer shall not be entitled to any employee benefits, including provident fund, gratuity, leave encashment, bonus, ESI, medical insurance, paid leave or any similar benefit, from the Client.

3.3 The Retainer shall be solely responsible for: (a) payment of his/her/its own income tax, GST, professional tax and other statutory dues; (b) compliance with the laws applicable to his/her/its profession or business; and (c) maintenance of his/her/its own infrastructure, office, equipment, insurance and personnel.

3.4 The Retainer shall not hold himself/herself/itself out as an employee, agent or representative of the Client, and shall not have the authority to bind the Client to any contract or obligation, except as expressly authorised in writing by the Client.

4. RETAINER FEES, INVOICING AND PAYMENT

4.1 Retainer Fee: In consideration of the Retainer Services, the Client shall pay the Retainer a fixed monthly retainer fee of \u20B9 {{monthly_retainer_fee}} (Rupees {{monthly_retainer_fee_words}} only) ("Retainer Fee"), exclusive of GST and applicable taxes.

4.2 The Retainer Fee covers up to {{included_hours}} ({{included_hours_words}}) hours of Retainer Services per month / the scope of services described in Schedule I (whichever is applicable). Any unused hours in a given month [shall lapse / may be carried forward up to {{carry_forward_months}} months \u2014 delete as applicable].

4.3 Invoicing: The Retainer shall raise a tax invoice on the Client on or before the {{invoice_date}} ({{invoice_date_words}}) day of each English calendar month, in compliance with the Central Goods and Services Tax Act, 2017, the relevant State GST Act and the Integrated Goods and Services Tax Act, 2017, mentioning its GSTIN, HSN/SAC codes, place of supply and the Client's GSTIN.

4.4 Additional Services: Any work falling outside the Scope of Services, or in excess of the included hours, shall be charged at \u20B9 {{additional_services_rate}} per hour / on such other rates as are mutually agreed in writing in advance. Such Additional Services shall be invoiced separately, with a clear description of the work performed and the time spent.

4.5 Payment Terms: Subject to receipt of a valid invoice, the Client shall pay the undisputed portion of the invoice within {{payment_days}} ({{payment_days_words}}) days from the date of receipt ("Credit Period"), by way of electronic transfer (NEFT/RTGS) to the bank account designated by the Retainer: A/c No. {{retainer_bank_account}} IFSC: {{retainer_bank_ifsc}} Bank: {{retainer_bank_name}}.

4.6 MSME: Where the Retainer is a Micro or Small Enterprise registered under the Micro, Small and Medium Enterprises Development Act, 2006, the Credit Period shall not exceed forty-five (45) days, and any delay in payment shall attract interest in accordance with Section 16 of the said Act.

4.7 Tax Deduction at Source: The Client shall be entitled to deduct tax at source (TDS) under Section 194-J of the Income-tax Act, 1961 (or any other applicable provision), and shall issue Form 16A within statutory timelines.

4.8 GST: All Fees are exclusive of GST, which shall be charged extra at the applicable rate. The Retainer shall be solely responsible for filing its returns and depositing GST with the appropriate authorities, and for ensuring that the Client is able to claim input tax credit. If the Client is denied input tax credit due to any default of the Retainer, the Retainer shall reimburse such denied credit along with interest and penalty.

4.9 Out-of-pocket Expenses: Reasonable out-of-pocket expenses (including travel, lodging, courier and similar costs) incurred by the Retainer in the course of performing the Retainer Services shall be reimbursed at actuals against original supporting documents, subject to prior written approval of the Client where any single expense exceeds \u20B9 {{expense_approval_threshold}}.

4.10 Late Payment: Any delay in payment of undisputed amounts beyond the Credit Period shall attract interest at the rate of {{late_payment_interest_rate}}% per annum from the due date until the date of actual payment, without prejudice to the Retainer's other rights under this Agreement.

4.11 Escalation: The Retainer Fee shall be reviewed annually and may be revised by mutual written agreement of the Parties, with effect from the next anniversary of the Effective Date.

5. OBLIGATIONS OF THE RETAINER

5.1 The Retainer shall:

(a) perform the Retainer Services with due skill, care, diligence and professionalism, in accordance with industry best practices and the standards of a competent professional providing similar services;

(b) comply with all instructions of the Client (consistent with this Agreement and Applicable Law) and act in the best interests of the Client at all times;

(c) comply with all Applicable Law and the rules, regulations, standards of conduct and professional ethics governing his/her/its profession (including, where applicable, the rules of the Bar Council of India, the Institute of Chartered Accountants of India, the Institute of Company Secretaries of India, the Institute of Cost Accountants of India, the Medical Council of India or such other professional body of which the Retainer is a member);

(d) promptly disclose to the Client any actual or potential conflict of interest in writing;

(e) maintain accurate records of the Retainer Services rendered, including time spent, communications and deliverables, and make such records available for inspection by the Client on reasonable notice;

(f) respond to communications from the Client within reasonable timelines and provide periodic updates on work-in-progress; and

(g) comply with the Client's reasonable policies on information security, data protection, anti-bribery and code of conduct, as notified to the Retainer from time to time.

5.2 The Retainer shall not, without the prior written consent of the Client, sub-contract or delegate the performance of the Retainer Services to any third party. Where any sub-contracting is permitted, the Retainer shall remain primarily liable for the acts and omissions of such sub-contractor, and shall ensure that such sub-contractor is bound by obligations of confidentiality and non-conflict equivalent to those contained herein.

6. OBLIGATIONS OF THE CLIENT

6.1 The Client shall:

(a) pay the Retainer Fee and other amounts payable under this Agreement punctually and in accordance with Clause 4;

(b) provide the Retainer with all such information, documents, records, access and instructions as may reasonably be required for proper performance of the Retainer Services;

(c) ensure that all information and documents furnished to the Retainer are true, accurate and complete to the best of the Client's knowledge; and

(d) designate a single point of contact ("SPOC") for day-to-day coordination with the Retainer.

6.2 The Retainer shall be entitled to rely on the information and instructions provided by the Client without independent verification, unless the Retainer has actual knowledge that such information or instructions are incorrect, misleading or fraudulent.

7. EXCLUSIVITY AND CONFLICT OF INTEREST

7.1 This engagement is on a non-exclusive basis. The Retainer shall be free to render similar services to other clients, provided that:

(a) such other engagements do not interfere with or prejudice the Retainer's ability to render the Retainer Services to the Client; and

(b) such other engagements do not give rise to any actual or potential conflict of interest with the Client.

7.2 The Retainer shall not, during the Term, accept any engagement from a direct competitor of the Client in respect of any matter that would create a conflict of interest, without the prior written consent of the Client.

7.3 The Retainer shall promptly disclose to the Client any actual, potential or perceived conflict of interest, and shall, at the Client's option, either (a) decline the conflicting engagement, (b) put in place appropriate ethical walls and conflict-management measures, or (c) withdraw from the Retainer Services in respect of the affected matter.

8. CONFIDENTIALITY

8.1 The Retainer acknowledges that, in the course of providing the Retainer Services, he/she/it will have access to confidential and proprietary information of the Client, including business plans, financial information, customer and supplier data, trade secrets, technical information, personnel information, legal strategy, advice provided by the Retainer, and any other information not generally known to the public ("Confidential Information").

8.2 The Retainer shall, both during the Term and at all times thereafter:

(a) hold all Confidential Information in strict confidence;

(b) not disclose, publish, communicate or make available any Confidential Information to any third party, except to its own personnel on a need-to-know basis (who shall be bound by equivalent obligations);

(c) not use any Confidential Information for any purpose other than the proper performance of the Retainer Services; and

(d) take all reasonable steps to safeguard Confidential Information against unauthorised access, use or disclosure.

8.3 The obligations of confidentiality shall not apply to information that (a) is or becomes part of the public domain through no fault of the Retainer; (b) was lawfully in the Retainer's possession prior to disclosure; (c) is lawfully received from a third party without restriction; (d) is independently developed without reference to the Confidential Information; or (e) is required to be disclosed by Applicable Law or by an order of a court or regulatory authority, provided the Retainer gives the Client prompt prior notice (where legally permissible).

8.4 Privileged Communications: Where the Retainer is an advocate, the communications between the Client and the Retainer shall additionally be protected by attorney-client privilege under Sections 126 to 129 of the Indian Evidence Act, 1872, and the Retainer shall maintain such privilege at all times.

8.5 Survival: The obligations under this Clause 8 shall survive expiry or termination of this Agreement; obligations in respect of trade secrets shall continue in perpetuity.

9. INTELLECTUAL PROPERTY

9.1 Background IP: Each Party shall retain all rights in its own pre-existing intellectual property, methodologies, templates, tools and know-how ("Background IP").

9.2 Work Product: Subject to payment of the Retainer Fee, all intellectual property rights in the deliverables, opinions, reports, drafts, advice, drawings, designs and other work product created by the Retainer specifically for the Client under this Agreement ("Work Product") shall vest exclusively in the Client upon creation, on a "work-for-hire" basis under Section 17 of the Copyright Act, 1957. To the extent any rights do not so vest automatically, the Retainer hereby irrevocably and unconditionally assigns to the Client all such rights, free of any encumbrance, with effect from the date of creation.

9.3 Background IP Licence: The Retainer grants to the Client a perpetual, irrevocable, worldwide, royalty-free, non-exclusive licence to use any Background IP of the Retainer incorporated into the Work Product, solely to the extent necessary to use the Work Product.

9.4 Residual Knowledge: Nothing in this Agreement shall restrict the Retainer from using, in the ordinary course of his/her/its profession, the general knowledge, skills, experience and know-how (not constituting Confidential Information) acquired during the performance of the Retainer Services.

9.5 Publicity: The Retainer shall not use the name, logo, trademark or branding of the Client in any publicity, marketing material, website or client list, or refer to the Client as a reference, without the prior written consent of the Client.

10. TERMINATION

10.1 Termination for Convenience: Either Party may terminate this Agreement at any time, without cause, by giving the other Party not less than {{termination_notice_days}} ({{termination_notice_days_words}}) days' prior written notice, or by paying/forfeiting the Retainer Fee for the notice period in lieu thereof.

10.2 Termination for Cause: Either Party may terminate this Agreement forthwith by written notice to the other Party if:

(a) the other Party commits a material breach which is incapable of remedy or, if capable of remedy, is not remedied within fifteen (15) days of receipt of written notice;

(b) the other Party becomes insolvent, files for bankruptcy or has insolvency proceedings initiated against it under the Insolvency and Bankruptcy Code, 2016;

(c) in the case of the Retainer, the Retainer is suspended, debarred or struck off from the rolls by his/her/its professional regulatory body, or loses any licence or registration necessary for performing the Retainer Services;

(d) the other Party is convicted of any offence involving moral turpitude or violation of anti-bribery laws; or

(e) in the case of the Retainer, on death, prolonged illness or permanent incapacity of the Retainer (where the Retainer is an individual).

10.3 Consequences of Termination: Upon termination or expiry of this Agreement:

(a) the Retainer shall immediately cease the Retainer Services (unless otherwise instructed) and deliver to the Client all Work Product, Confidential Information, files, records and Client property in his/her/its possession;

(b) the Client shall pay the Retainer Fee and all undisputed Additional Services charges and reimbursable expenses up to the effective date of termination, on a pro-rata basis;

(c) the Retainer shall, at the Client's request and at no additional cost (for a period of up to thirty (30) days), provide reasonable transition assistance to enable the Client to take over or hand over the matters to a successor; and

(d) all accrued rights and liabilities of the Parties up to the date of termination shall survive.

10.4 Survival: The provisions relating to confidentiality, intellectual property, payment of accrued fees, indemnity, limitation of liability and dispute resolution shall survive termination.

11. REPRESENTATIONS AND WARRANTIES

11.1 The Retainer represents and warrants that:

(a) he/she/it possesses the requisite qualifications, experience, expertise, professional registrations and licences to render the Retainer Services;

(b) he/she/it is not subject to any disciplinary proceedings, suspension, debarment or restriction by any professional regulatory body;

(c) he/she/it is not bound by any non-compete, non-solicit, exclusivity or confidentiality obligation to any third party that would be breached by entering into or performing this Agreement;

(d) the Retainer Services and any Work Product shall not infringe the intellectual property or other rights of any third party; and

(e) he/she/it shall comply with all Applicable Law in the performance of the Retainer Services.

11.2 The Client represents and warrants that it has the full power and authority to enter into and perform this Agreement, and that all information furnished to the Retainer is true and accurate to the best of the Client's knowledge.

12. INDEMNIFICATION AND LIMITATION OF LIABILITY

12.1 The Retainer shall indemnify, defend and hold harmless the Client from and against any losses, damages, claims, costs and expenses (including reasonable attorneys' fees) arising out of: (a) any breach of this Agreement by the Retainer (including breach of any representation, warranty or confidentiality obligation); (b) any wilful misconduct, gross negligence or fraud of the Retainer; (c) any infringement of third-party intellectual property rights by the Work Product; or (d) any claim by the Retainer's personnel or sub-contractors against the Client.

12.2 The Client shall indemnify the Retainer against any third-party claim arising directly out of the Client's wilful misconduct, gross negligence or breach of this Agreement.

12.3 Limitation of Liability: Except for liability arising from (a) breach of confidentiality, (b) infringement of intellectual property, (c) indemnification obligations, (d) gross negligence, fraud or wilful misconduct, and (e) liability that cannot be limited under Applicable Law (including liability under professional regulatory codes), the aggregate liability of either Party under this Agreement shall not exceed an amount equal to the total Retainer Fees paid by the Client to the Retainer during the twelve (12) months preceding the event giving rise to the claim.

12.4 Neither Party shall be liable for any indirect, incidental, special, consequential or punitive damages, or for loss of profits, revenue, goodwill or data, except in cases falling within the carve-outs in Clause 12.3.

12.5 Insurance: The Retainer shall, where required by his/her/its professional body or where the nature of the Retainer Services so warrants, maintain professional indemnity insurance of not less than \u20B9 {{professional_indemnity_cover}} throughout the Term.

13. NON-SOLICITATION

13.1 During the Term and for a period of twelve (12) months thereafter, neither Party shall, directly or indirectly, solicit for employment or engagement any employee or contractor of the other Party with whom it came into contact in connection with this Agreement, without the prior written consent of the other Party. This restriction shall not apply to general public solicitations or responses thereto.

14. DATA PROTECTION

14.1 The Retainer shall comply with the Information Technology Act, 2000 and the rules framed thereunder, and the Digital Personal Data Protection Act, 2023, in respect of any personal data accessed, collected, processed, stored or transmitted in the course of the Retainer Services.

14.2 The Retainer shall implement reasonable security safeguards, shall not transfer any personal data outside India except in accordance with Applicable Law and with the Client's prior written consent, and shall, on termination, return or destroy all such data as instructed by the Client.

14.3 The Retainer shall promptly notify the Client of any personal data breach, in any event within twenty-four (24) hours of becoming aware.

15. ANTI-BRIBERY AND COMPLIANCE

15.1 Each Party warrants that it has not, and shall not, directly or indirectly, offer, give, promise or authorise any bribe, kickback, facilitation payment or other improper benefit to any government official, public servant or any other person in connection with this Agreement.

15.2 Each Party shall comply with the Prevention of Corruption Act, 1988 and the Prevention of Money Laundering Act, 2002.

16. FORCE MAJEURE

16.1 Neither Party shall be liable for any failure or delay in performance (other than payment obligations) due to causes beyond its reasonable control, including acts of God, war, terrorism, riots, epidemics, pandemics, fire, flood, earthquake, governmental action or change in law ("Force Majeure").

16.2 The affected Party shall promptly notify the other Party in writing and shall use reasonable efforts to mitigate the impact. If the Force Majeure event continues for a period exceeding sixty (60) days, either Party may terminate this Agreement by written notice without liability.

17. GOVERNING LAW AND DISPUTE RESOLUTION

17.1 This Agreement shall be governed by and construed in accordance with the laws of the Republic of India.

17.2 The Parties shall first attempt to resolve any dispute amicably through good-faith negotiations within thirty (30) days of written notice.

17.3 Any dispute, controversy or claim that is not resolved amicably shall be referred to arbitration under the Arbitration and Conciliation Act, 1996 (as amended), by a sole arbitrator mutually appointed by the Parties (or, failing agreement within thirty (30) days, appointed in accordance with the said Act). The seat and venue of arbitration shall be {{arbitration_city}}, India. The language shall be English. The award shall be final and binding.

17.4 Subject to Clause 17.3, the courts at {{jurisdiction_city}}, India shall have exclusive jurisdiction, including for interim relief under Section 9 of the Arbitration and Conciliation Act, 1996.

17.5 Notwithstanding the existence of any dispute, both Parties shall continue to perform their respective obligations under this Agreement, and the Client shall continue to pay the undisputed portion of the Retainer Fee.

18. NOTICES

18.1 All notices shall be in writing and delivered personally, by registered/speed post AD, by courier, or by email (with confirmation), to the addresses set out below or as updated in writing:

If to the Client:

Address: {{client_notice_address}}  Attention: {{client_notice_attention}}  Email: {{client_notice_email}}

If to the Retainer:

Address: {{retainer_notice_address}}  Attention: {{retainer_notice_attention}}  Email: {{retainer_notice_email}}

19. MISCELLANEOUS

19.1 Entire Agreement: This Agreement, together with its Schedule, constitutes the entire agreement between the Parties and supersedes all prior discussions, correspondence and understandings.

19.2 Amendment: Any amendment shall be in writing and signed by both Parties.

19.3 Severability: If any provision is held invalid or unenforceable, the remaining provisions shall continue in full force.

19.4 Waiver: No failure or delay in exercising any right shall constitute a waiver.

19.5 Assignment: Given the personal nature of the engagement, the Retainer shall not assign this Agreement or any rights or obligations hereunder. The Client may assign this Agreement to its Affiliate or successor.

19.6 Counterparts and Electronic Execution: This Agreement may be executed in counterparts (including by electronic signature under the Information Technology Act, 2000), each of which shall be deemed an original.

19.7 Stamp Duty: Stamp duty payable on this Agreement, if any, shall be borne by {{stamp_duty_bearer}}.

19.8 No Third-Party Beneficiaries: Save as expressly provided, this Agreement does not confer any rights on any person who is not a Party.



IN WITNESS WHEREOF, the Parties have executed this Retainer Agreement on the day, month and year first hereinabove written.



For and on behalf of the Client:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



For and on behalf of the Retainer:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________

SCHEDULE I \u2014 SCOPE OF SERVICES & COMMERCIAL TERMS

A. Scope of Retainer Services:

1. ____________________________________

2. ____________________________________

3. ____________________________________

4. ____________________________________

5. ____________________________________



B. Specific Exclusions (work not covered by the Retainer Fee):

1. ____________________________________

2. ____________________________________

3. ____________________________________



C. Commercial Summary:

Monthly Retainer Fee\t\u20B9 {{monthly_retainer_fee}} + GST
Hours Included per Month\t____ hours
Rate for Additional Services\t\u20B9 ____________ per hour + GST
Invoice Cycle\tMonthly, on or before ____ day of the month
Credit Period\t{{payment_days}} days from date of invoice
Initial Term\t____ months/years
Notice Period for Termination\t____ days
Late Payment Interest\t____% per annum
Annual Fee Review\tOn each anniversary of Effective Date



D. Single Point of Contact (SPOC):

Client SPOC: Name: ____________  Designation: ____________  Email: ____________  Phone: ____________

Retainer SPOC: Name: ____________  Designation: ____________  Email: ____________  Phone: ____________`;

const RETAINER_VARIABLES = [
  "execution_place",
  "execution_day",
  "execution_month",
  "execution_year",
  "client_name",
  "client_entity_type",
  "client_address",
  "client_pan",
  "client_cin",
  "client_gstin",
  "client_signatory",
  "retainer_name",
  "retainer_entity_type",
  "retainer_address",
  "retainer_pan",
  "retainer_cin",
  "retainer_gstin",
  "retainer_msme_no",
  "retainer_professional_reg_no",
  "client_business_description",
  "retainer_services_field",
  "initial_term",
  "initial_term_words",
  "renewal_term",
  "renewal_term_words",
  "non_renewal_notice_days",
  "non_renewal_notice_days_words",
  "monthly_retainer_fee",
  "monthly_retainer_fee_words",
  "included_hours",
  "included_hours_words",
  "carry_forward_months",
  "invoice_date",
  "invoice_date_words",
  "additional_services_rate",
  "payment_days",
  "payment_days_words",
  "retainer_bank_account",
  "retainer_bank_ifsc",
  "retainer_bank_name",
  "expense_approval_threshold",
  "late_payment_interest_rate",
  "termination_notice_days",
  "termination_notice_days_words",
  "professional_indemnity_cover",
  "arbitration_city",
  "jurisdiction_city",
  "client_notice_address",
  "client_notice_attention",
  "client_notice_email",
  "retainer_notice_address",
  "retainer_notice_attention",
  "retainer_notice_email",
  "stamp_duty_bearer",
];

// ---------------------------------------------------------------------------
// Commercial Lease Deed
// ---------------------------------------------------------------------------

const LEASE_TEXT = `COMMERCIAL LEASE DEED

(Lease of Commercial Premises)

This Commercial Lease Deed ("Lease Deed" / "Agreement") is made and executed at {{execution_place}} on this {{execution_day}} day of {{execution_month}}, {{execution_year}} ("Execution Date").



BY AND BETWEEN



{{lessor_name}}, {{lessor_parent_name}}, {{lessor_entity_details}}, PAN: {{lessor_pan}}, CIN (if applicable): {{lessor_cin}}, represented by its authorised signatory {{lessor_signatory}} (hereinafter referred to as the "Lessor" / "Landlord", which expression shall, unless repugnant to the context, be deemed to include his/her/its heirs, legal representatives, executors, administrators, successors-in-interest and permitted assigns) of the ONE PART;



AND



{{lessee_name}}, {{lessee_entity_type}}, having its registered office / principal place of business at {{lessee_address}}, PAN: {{lessee_pan}}, CIN/LLPIN: {{lessee_cin}}, GSTIN: {{lessee_gstin}}, represented by its authorised signatory {{lessee_signatory}} (hereinafter referred to as the "Lessee" / "Tenant", which expression shall, unless repugnant to the context, be deemed to include its successors-in-interest and permitted assigns) of the OTHER PART.



The Lessor and the Lessee are hereinafter individually referred to as a "Party" and collectively as the "Parties".

RECITALS

A. The Lessor is the absolute, lawful and exclusive owner of, and is in peaceful possession of, all that piece and parcel of commercial premises more particularly described in Schedule I (the "Demised Premises" / "Scheduled Property"), having acquired the same by virtue of {{title_deed_type}} dated {{title_deed_date}}, registered as Document No. {{title_deed_doc_no}} at the Office of the Sub-Registrar of {{sub_registrar_office}}.

B. The Lessor has clear and marketable title to the Demised Premises, free from all encumbrances, charges, liens, claims and demands, and has the absolute right to grant a lease of the Demised Premises.

C. The Lessee, having inspected the Demised Premises and having satisfied itself as to the suitability thereof, has approached the Lessor to take the Demised Premises on lease for use as a commercial establishment for the purpose more particularly set out in Clause 4 (the "Permitted Use").

D. The Lessor has agreed to let, and the Lessee has agreed to take on lease, the Demised Premises on the terms and conditions hereinafter set out.



NOW THIS LEASE DEED WITNESSETH AS FOLLOWS:

1. DEFINITIONS AND INTERPRETATION

1.1 In this Lease Deed, unless the context otherwise requires:

(a) "Applicable Law" means all statutes, rules, regulations, byelaws, notifications and orders of any governmental, statutory, regulatory, municipal or other authority in India, in force from time to time.

(b) "Commencement Date" means {{commencement_date}}, being the date from which the Lease shall commence.

(c) "Common Areas" means the common areas, facilities and amenities of the building/complex in which the Demised Premises are situated, including lobbies, corridors, staircases, lifts, parking areas and entrances, the use of which shall be available to the Lessee on a non-exclusive basis.

(d) "Fit-Out Period" means the period of {{fit_out_days}} ({{fit_out_days_words}}) days from the Commencement Date during which the Lessee shall carry out interior fit-out works at the Demised Premises, as more particularly described in Clause 8.

(e) "Rent" means the monthly rent payable by the Lessee to the Lessor as set out in Clause 5.

(f) "Security Deposit" means the interest-free refundable security deposit payable by the Lessee to the Lessor as set out in Clause 6.

(g) "Term" means the period of the lease as set out in Clause 3.

1.2 Headings are for convenience only. References to statutes include any modification or re-enactment. "Including" means "including without limitation".

2. GRANT OF LEASE

2.1 In consideration of the Rent, the Security Deposit and the covenants on the part of the Lessee herein contained, the Lessor hereby demises and leases unto the Lessee, and the Lessee hereby takes on lease from the Lessor, the Demised Premises more particularly described in Schedule I, together with the right to use the Common Areas and the fixtures, fittings, amenities and facilities listed in Schedule II, on the terms and conditions set out herein.

2.2 The Lessor shall, on the Commencement Date, hand over vacant, peaceful and physical possession of the Demised Premises to the Lessee, in a tenantable condition fit for the Permitted Use, against execution of a written possession-handover letter recording the meter readings and the inventory of fixtures and fittings (Schedule II).

3. TERM AND RENEWAL

3.1 This Lease shall be for an initial period of {{lease_term_years}} ({{lease_term_words}}) years ("Initial Term"), commencing on the Commencement Date and ending on {{lease_end_date}}, unless earlier terminated in accordance with Clause 14.

3.2 Lock-in Period: Notwithstanding anything contained herein, neither Party shall be entitled to terminate this Lease (otherwise than for material breach by the other Party) for a period of {{lock_in_years}} ({{lock_in_years_words}}) years from the Commencement Date ("Lock-in Period"). If the Lessee terminates the Lease during the Lock-in Period (other than for material breach by the Lessor), the Lessee shall pay to the Lessor the Rent for the unexpired portion of the Lock-in Period as liquidated damages.

3.3 Renewal: The Lessee shall have the option to renew this Lease for a further period of {{renewal_term_years}} ({{renewal_term_words}}) years ("Renewal Term") on the same terms and conditions, save and except an escalation in Rent as provided in Clause 5.3, by giving the Lessor a written notice of its intention to renew not less than {{renewal_notice_months}} ({{renewal_notice_months_words}}) months prior to the expiry of the Initial Term. The renewal shall be effected by way of a fresh registered lease deed, the costs of which shall be borne by {{renewal_deed_cost_bearer}}.

4. PERMITTED USE

4.1 The Lessee shall use the Demised Premises solely for the purpose of {{permitted_use}} ("Permitted Use"), and for no other purpose whatsoever, without the prior written consent of the Lessor.

4.2 The Lessee shall not use the Demised Premises for any unlawful, immoral, hazardous, dangerous, offensive or noisy purpose, nor for any purpose which may cause nuisance, annoyance or inconvenience to the Lessor or the occupants of the neighbouring premises.

4.3 The Lessee shall obtain and maintain, at its own cost and risk, all licences, permits, registrations and approvals (including trade licence, GST registration, Shops & Establishments registration, fire safety NOC, and any sector-specific approvals) required for carrying on the Permitted Use at the Demised Premises. The Lessor shall extend reasonable cooperation in obtaining such licences, but shall have no liability if any such licence is denied or revoked.

5. RENT, ESCALATION AND PAYMENT

5.1 The Lessee shall pay to the Lessor a monthly rent of \u20B9 {{monthly_rent_amount}} (Rupees {{monthly_rent_words}} only) ("Rent"), exclusive of GST and applicable taxes.

5.2 The Rent shall be payable in advance, on or before the {{rent_due_date}} ({{rent_due_date_words}}) day of each English calendar month, by way of electronic transfer (NEFT/RTGS/UPI) to the bank account designated by the Lessor: A/c No. {{lessor_bank_account}} IFSC: {{lessor_bank_ifsc}} Bank: {{lessor_bank_name}}.

5.3 Escalation: The Rent shall be escalated by {{escalation_percentage}}% ({{escalation_percentage_words}} per cent) at the end of every {{escalation_period_months}} ({{escalation_period_words}}) months / on each anniversary of the Commencement Date, on a compounded basis.

5.4 GST: The Rent is exclusive of Goods and Services Tax, which shall be charged extra at the applicable rate and paid by the Lessee. The Lessor shall raise tax invoices in compliance with the CGST Act, 2017 and applicable State GST laws.

5.5 TDS: The Lessee shall be entitled to deduct tax at source on the Rent in accordance with Section 194-I of the Income-tax Act, 1961, and shall issue Form 16A within statutory timelines.

5.6 Late Payment: Any delay in payment of Rent beyond the due date shall attract interest at the rate of {{late_payment_interest_rate}}% per annum, calculated from the due date until the date of actual payment, without prejudice to the Lessor's other rights under this Lease.

6. SECURITY DEPOSIT

6.1 The Lessee shall, on or before the Commencement Date, pay to the Lessor an interest-free refundable security deposit of \u20B9 {{security_deposit_amount}} (Rupees {{security_deposit_words}} only), being equivalent to {{security_deposit_months}} ({{security_deposit_months_words}}) months' Rent ("Security Deposit"), by way of electronic transfer to the Lessor's designated bank account.

6.2 The Security Deposit shall be held by the Lessor as security for the due performance and observance by the Lessee of its obligations under this Lease, including payment of Rent, maintenance charges, utilities and damages (if any).

6.3 The Security Deposit shall not be adjusted against any Rent during the Term, except with the prior written consent of the Lessor.

6.4 Refund: The Security Deposit shall be refunded by the Lessor to the Lessee, free of interest, simultaneously with the handover of vacant and peaceful possession of the Demised Premises by the Lessee on expiry or earlier termination of this Lease, after deducting:

(a) any unpaid Rent, maintenance charges, utility charges or other dues owed by the Lessee;

(b) the cost of repairing any damage to the Demised Premises caused by the Lessee or its representatives, beyond normal wear and tear;

(c) any other amount payable by the Lessee under this Lease.

6.5 If, due to any escalation in Rent, the Security Deposit falls below {{security_deposit_top_up_months}} ({{security_deposit_top_up_words}}) months' then-current Rent, the Lessee shall, on the Lessor's written request, top up the Security Deposit to the equivalent of {{security_deposit_top_up_months}} months' then-current Rent.

7. MAINTENANCE CHARGES, UTILITIES AND TAXES

7.1 Maintenance / CAM Charges: In addition to the Rent, the Lessee shall pay common area maintenance charges ("CAM Charges") of \u20B9 ____________ per square foot per month, plus applicable GST, towards the upkeep of Common Areas, security, housekeeping, lifts, DG back-up, water, gardening and similar services. The CAM Charges may be revised by the Lessor / building management from time to time.

7.2 Utilities: The Lessee shall pay, directly to the concerned authorities or service providers, all charges for electricity, water, gas, telephone, internet, data and other utilities consumed at the Demised Premises, based on actual meter/sub-meter readings, throughout the Term.

7.3 Property Taxes: All municipal taxes, property taxes, ground rent and similar statutory levies on the Demised Premises shall be borne by the Lessor. Any taxes, cess or levies attributable to the Lessee's use, occupation or business shall be borne by the Lessee.

7.4 Stamp Duty and Registration: All stamp duty, registration charges and incidental costs payable on this Lease Deed shall be borne by {{stamp_duty_bearer}}.

8. FIT-OUT, ALTERATIONS AND IMPROVEMENTS

8.1 Fit-Out Period: The Lessor shall grant the Lessee a Fit-Out Period of {{fit_out_days}} ({{fit_out_days_words}}) days from the Commencement Date ("Fit-Out Period"), during which the Lessee shall carry out the interior fit-out works at the Demised Premises. Rent shall / shall not be payable during the Fit-Out Period [delete as applicable]; CAM Charges and utility charges shall be payable from the Commencement Date.

8.2 The Lessee shall not carry out any structural alterations, additions or modifications to the Demised Premises (including breaking, demolishing or extending walls, columns, beams or load-bearing structures) without the prior written consent of the Lessor and the prior approval of the concerned municipal/statutory authorities.

8.3 The Lessee may, at its own cost, carry out non-structural interior works (such as partitions, false ceilings, electrical fittings, air-conditioning, IT cabling, signage, furniture and fixtures), subject to compliance with building rules, fire safety norms and Applicable Law.

8.4 All non-removable additions and improvements made by the Lessee shall, on expiry or earlier termination of this Lease, become the property of the Lessor without any compensation to the Lessee. The Lessee shall be entitled to remove its movable furniture, fixtures, equipment, IT infrastructure and signage, provided that any damage caused in the course of removal is made good by the Lessee at its own cost.

8.5 Signage: The Lessee shall be entitled to display its name, logo and signage at the Demised Premises, at locations approved by the Lessor and the building management, in compliance with municipal regulations.

9. LESSOR'S COVENANTS

9.1 The Lessor covenants with the Lessee as follows:

(a) Title: The Lessor has good and marketable title to the Demised Premises and has the full right, power and authority to grant this Lease.

(b) Quiet Enjoyment: The Lessee shall, on payment of Rent and observance of the covenants herein contained, peacefully and quietly hold, possess and enjoy the Demised Premises during the Term, without any interruption, disturbance, claim or hindrance from the Lessor or any person claiming through or under the Lessor.

(c) Encumbrances: The Demised Premises are free from all encumbrances, mortgages, charges, liens, attachments, litigation, acquisition or requisition proceedings, and the Lessor undertakes to keep the Lessee indemnified against any claim or demand by any third party in respect thereof.

(d) Taxes and Outgoings: The Lessor shall punctually pay all property taxes, ground rent and outgoings payable in respect of the Demised Premises, save and except those expressly payable by the Lessee under this Lease.

(e) Major Repairs: The Lessor shall, at its own cost, carry out all major and structural repairs to the Demised Premises (including repairs to the roof, external walls, foundations, drainage, plumbing mains and electrical mains) and shall keep the building in a sound and habitable condition.

(f) Insurance: The Lessor shall maintain adequate insurance over the building structure of the Demised Premises against fire and other standard perils.

(g) Sale / Transfer: In the event the Lessor sells, transfers or otherwise disposes of the Demised Premises during the Term, the Lessor shall ensure that the transferee assumes and is bound by all the obligations of the Lessor under this Lease, and shall give the Lessee written notice of such transfer.

10. LESSEE'S COVENANTS

10.1 The Lessee covenants with the Lessor as follows:

(a) Punctual Payment: The Lessee shall punctually pay the Rent, CAM Charges, utilities and all other amounts payable under this Lease.

(b) Use: The Lessee shall use the Demised Premises only for the Permitted Use and in accordance with Applicable Law.

(c) Care: The Lessee shall keep the Demised Premises in a clean, hygienic and tenantable condition and shall use the Common Areas with due care.

(d) Day-to-Day Repairs: The Lessee shall, at its own cost, attend to all day-to-day and minor repairs (including replacement of light bulbs, taps, washers, broken glass, and routine maintenance of fittings installed by the Lessee), and any damage caused by the Lessee or its representatives beyond normal wear and tear.

(e) No Nuisance: The Lessee shall not cause any nuisance, annoyance, damage or inconvenience to the Lessor or to the occupants of the neighbouring premises.

(f) No Hazardous Storage: The Lessee shall not store or keep any inflammable, hazardous, explosive, toxic or contraband substances at the Demised Premises, except in such quantities and manner as are reasonably required for the Permitted Use and in compliance with Applicable Law.

(g) Compliance: The Lessee shall comply with all Applicable Law, building rules, society/association byelaws and the directions of statutory authorities, in respect of its occupation and use of the Demised Premises.

(h) Inspection: The Lessee shall permit the Lessor and its authorised representatives to enter and inspect the Demised Premises at reasonable times, on prior notice (except in case of emergency), to verify the state of repair and compliance with this Lease.

(i) Insurance: The Lessee shall, at its own cost, maintain insurance over its furniture, fixtures, equipment, stock-in-trade and inventory at the Demised Premises against fire, theft and other standard perils, and shall maintain public liability insurance of not less than \u20B9 {{lessee_public_liability_insurance}}.

(j) Surrender: On expiry or earlier termination of this Lease, the Lessee shall hand over vacant, peaceful and physical possession of the Demised Premises to the Lessor, in the same condition as on the Commencement Date, subject to normal wear and tear and the Lessee's permitted alterations.

11. ASSIGNMENT, SUB-LETTING AND PARTING WITH POSSESSION

11.1 The Lessee shall not assign, transfer, sub-let, mortgage, charge or part with possession of the Demised Premises, in whole or in part, to any third party, without the prior written consent of the Lessor.

11.2 Notwithstanding the above, the Lessee may, with prior written notice to the Lessor (and without requiring fresh consent), permit the use and occupation of the Demised Premises by its Affiliates, group companies, holding company, subsidiaries or associate entities, provided that the Lessee shall remain primarily liable for all obligations under this Lease.

12. FORCE MAJEURE

12.1 If the Demised Premises or any material part thereof is destroyed or rendered unfit for the Permitted Use due to fire, flood, earthquake, riot, war, pandemic, epidemic, lockdown, governmental action, requisition, acquisition or other event of force majeure beyond the reasonable control of the Parties ("Force Majeure"), without any fault of the Lessee:

(a) the Rent shall be proportionately suspended or abated for the period during which the Demised Premises are unfit for use;

(b) if the Demised Premises remain unfit for use for a continuous period exceeding {{force_majeure_months}} ({{force_majeure_months_words}}) months, either Party shall be entitled to terminate this Lease by written notice, without any liability, and the Lessor shall refund the Security Deposit (after lawful deductions) to the Lessee.

12.2 Each Party shall promptly notify the other of any Force Majeure event and shall use reasonable efforts to mitigate its impact.

13. INSURANCE AND INDEMNITY

13.1 Each Party shall indemnify and keep the other Party indemnified against all losses, damages, claims, costs and expenses arising out of any breach of its covenants under this Lease or any negligent or wilful act or omission of itself or its representatives.

13.2 The Lessor shall not be liable for any loss or damage to the Lessee's movable property, stock-in-trade, equipment or personnel at the Demised Premises, unless caused by the wilful misconduct or gross negligence of the Lessor.

14. TERMINATION

14.1 Notice of Termination: Subject to the Lock-in Period in Clause 3.2, either Party may terminate this Lease without cause by giving the other Party not less than {{termination_notice_months}} ({{termination_notice_months_words}}) months' prior written notice, or by paying/forfeiting Rent in lieu thereof.

14.2 Termination by the Lessor for Default: The Lessor may, without prejudice to its other rights, terminate this Lease forthwith by written notice to the Lessee if:

(a) the Lessee fails to pay the Rent or any other amount due under this Lease for a period exceeding {{rent_default_months}} ({{rent_default_months_words}}) months;

(b) the Lessee commits a material breach of any covenant under this Lease and fails to remedy the same within thirty (30) days of receipt of written notice;

(c) the Lessee uses the Demised Premises for any purpose other than the Permitted Use, or for any unlawful purpose;

(d) the Lessee assigns, sub-lets or parts with possession of the Demised Premises in breach of Clause 11;

(e) the Lessee becomes insolvent, files for bankruptcy or has insolvency proceedings initiated against it under the Insolvency and Bankruptcy Code, 2016.

14.3 Termination by the Lessee for Default: The Lessee may, without prejudice to its other rights, terminate this Lease forthwith by written notice to the Lessor if the Lessor commits a material breach of its covenants and fails to remedy the same within thirty (30) days of receipt of written notice.

14.4 Consequences of Termination: Upon expiry or earlier termination of this Lease:

(a) the Lessee shall hand over vacant, peaceful and physical possession of the Demised Premises to the Lessor, along with all keys, access cards and the inventory listed in Schedule II;

(b) the Lessor shall refund the Security Deposit (after lawful deductions) to the Lessee simultaneously with the handover of possession;

(c) the Lessee shall remove its movable furniture, fixtures, equipment and signage, and shall make good any damage caused in the course of removal;

(d) all accrued rights and liabilities of the Parties up to the date of termination shall survive.

14.5 Holding Over: If the Lessee continues to occupy the Demised Premises after the expiry or earlier termination of this Lease, without the Lessor's written consent, the Lessee shall be liable to pay Rent at twice (2x) the then-prevailing Rent ("Holding-Over Rent") for each month or part thereof of such unauthorised occupation, without prejudice to the Lessor's right to seek eviction and damages. Such payment shall not be deemed to create a tenancy.

15. REPRESENTATIONS AND WARRANTIES

15.1 The Lessor represents and warrants that: (a) it is the sole, absolute and lawful owner of the Demised Premises; (b) it has the full right, power and authority to grant this Lease; (c) the Demised Premises are free from all encumbrances and litigation; (d) all property taxes and outgoings up to the Commencement Date have been paid; (e) the building/structure has been constructed in accordance with the sanctioned plan and has obtained all necessary occupancy/completion certificates; and (f) the grant of this Lease does not violate any law, contract or obligation binding on the Lessor.

15.2 The Lessee represents and warrants that: (a) it is duly incorporated/registered and validly existing under Applicable Law; (b) it has the full right, power and authority to enter into and perform this Lease; and (c) the execution and performance of this Lease does not violate any law, contract or obligation binding on it.

16. REGISTRATION AND STAMP DUTY

16.1 The Parties acknowledge that, under Section 17 of the Registration Act, 1908 read with Section 107 of the Transfer of Property Act, 1882, a lease of immovable property from year to year, or for any term exceeding one (1) year, or reserving a yearly rent, is required to be compulsorily registered.

16.2 This Lease Deed shall accordingly be presented for registration before the jurisdictional Office of the Sub-Registrar of Assurances within the time prescribed under the Registration Act, 1908. Both Parties shall extend full cooperation, including being personally present (or through duly authorised representatives) before the Sub-Registrar.

16.3 All stamp duty, registration fees and incidental charges shall be borne by {{stamp_duty_bearer}}, in accordance with the applicable State Stamp Act.

17. GOVERNING LAW AND DISPUTE RESOLUTION

17.1 This Lease Deed shall be governed by and construed in accordance with the laws of the Republic of India, including the Transfer of Property Act, 1882, the Registration Act, 1908, the Indian Stamp Act, 1899 (and the relevant State Stamp Act), the Specific Relief Act, 1963, and the rent control legislation (if applicable) of the State in which the Demised Premises are situated.

17.2 The Parties shall first attempt to resolve any dispute amicably through good-faith discussions within thirty (30) days of written notice.

17.3 Any dispute, controversy or claim that is not resolved amicably shall be referred to arbitration under the Arbitration and Conciliation Act, 1996 (as amended), by a sole arbitrator mutually appointed by the Parties (or, failing agreement within thirty (30) days, appointed in accordance with the said Act). The seat and venue of arbitration shall be {{arbitration_city}}, India. The language shall be English. The award shall be final and binding.

17.4 Subject to Clause 17.3, the courts at {{jurisdiction_city}}, India shall have exclusive jurisdiction, including for interim relief under Section 9 of the Arbitration and Conciliation Act, 1996 and for proceedings for eviction or recovery of possession.

18. NOTICES

18.1 All notices shall be in writing and shall be delivered personally, by registered/speed post AD, by courier, or by email (with confirmation), to the addresses set out below or as updated in writing:

If to the Lessor:

Address: {{lessor_notice_address}}  Attention: {{lessor_notice_attention}}  Email: {{lessor_notice_email}}

If to the Lessee:

Address: {{lessee_notice_address}}  Attention: {{lessee_notice_attention}}  Email: {{lessee_notice_email}}

19. MISCELLANEOUS

19.1 Entire Agreement: This Lease Deed, together with its Schedules, constitutes the entire agreement between the Parties and supersedes all prior discussions, correspondence, letters of intent and understandings.

19.2 Amendment: Any amendment to this Lease Deed shall be in writing and signed by both Parties, and (where required by law) duly stamped and registered.

19.3 Severability: If any provision is held invalid or unenforceable, the remaining provisions shall continue in full force.

19.4 Waiver: No failure or delay in exercising any right shall constitute a waiver. The Lessor's acceptance of Rent after a default by the Lessee shall not constitute a waiver of such default.

19.5 Counterparts: This Lease Deed has been executed in two (2) original counterparts \u2014 one (1) for the Lessor and one (1) for the Lessee \u2014 each of which shall be deemed an original.

19.6 Time of the Essence: Time shall be of the essence in respect of the Lessee's obligations to pay Rent and other amounts under this Lease.



IN WITNESS WHEREOF, the Parties have executed this Commercial Lease Deed on the day, month and year first hereinabove written, in the presence of the witnesses named below.



For and on behalf of the Lessor:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



For and on behalf of the Lessee:



_______________________________

Signature

Name: _______________________________

Designation: _______________________________

Date: _______________________________  Place: _______________________________



WITNESSES:



1. Name: _______________________________

   S/o, D/o, W/o: _______________________________

   Address: _______________________________

   Signature: _______________________________



2. Name: _______________________________

   S/o, D/o, W/o: _______________________________

   Address: _______________________________

   Signature: _______________________________

SCHEDULE I \u2014 DESCRIPTION OF THE DEMISED PREMISES

All that piece and parcel of commercial premises, more particularly described as follows:

Building / Project Name: ____________________________________

Unit / Office No.: ____________________________________

Floor: ____________________________________

Plot No. / Survey No.: ____________________________________

Street / Road: ____________________________________

Locality / Area: ____________________________________

City: ____________  District: ____________  State: ____________

PIN Code: ____________

Super Built-Up Area: ____________ sq. ft.

Carpet Area: ____________ sq. ft.

Car Parking Space(s) Allotted: ____________ (Nos.) at ____________



Bounded by:

North: ____________________________________

South: ____________________________________

East: ____________________________________

West: ____________________________________

SCHEDULE II \u2014 INVENTORY OF FIXTURES, FITTINGS & AMENITIES

(Provided by the Lessor and handed over with the Demised Premises)



S. No.\tItem / Description\tQuantity\tCondition

1\tElectrical fittings & switches\t\t

2\tLight fixtures & fans\t\t

3\tAir-conditioning units\t\t

4\tModular workstations / cabins\t\t

5\tWash basins & toilet fixtures\t\t

6\tDoors, windows & locks\t\t

7\tFire safety equipment\t\t

8\tWater tank & plumbing\t\t



Meter Readings on Commencement Date:

Electricity Meter No.: ____________  Reading: ____________

Water Meter No.: ____________  Reading: ____________

SCHEDULE III \u2014 RENT AND PAYMENT SCHEDULE

Initial Monthly Rent\t\u20B9 ____________
Rent Escalation\t____% every ____ months
Security Deposit\t\u20B9 ____________ (____ months' Rent)
CAM / Maintenance Charges\t\u20B9 ____________ per sq. ft. per month
Rent Due Date\tOn or before the ____ day of each month
Lock-in Period\t____ years from Commencement Date
Notice Period (post Lock-in)\t____ months
Late Payment Interest\t____% per annum`;

const LEASE_VARIABLES = [
  "execution_place",
  "execution_day",
  "execution_month",
  "execution_year",
  "lessor_name",
  "lessor_parent_name",
  "lessor_entity_details",
  "lessor_pan",
  "lessor_cin",
  "lessor_signatory",
  "lessee_name",
  "lessee_entity_type",
  "lessee_address",
  "lessee_pan",
  "lessee_cin",
  "lessee_gstin",
  "lessee_signatory",
  "title_deed_type",
  "title_deed_date",
  "title_deed_doc_no",
  "sub_registrar_office",
  "commencement_date",
  "fit_out_days",
  "fit_out_days_words",
  "lease_term_years",
  "lease_term_words",
  "lease_end_date",
  "lock_in_years",
  "lock_in_years_words",
  "renewal_term_years",
  "renewal_term_words",
  "renewal_notice_months",
  "renewal_notice_months_words",
  "renewal_deed_cost_bearer",
  "permitted_use",
  "monthly_rent_amount",
  "monthly_rent_words",
  "rent_due_date",
  "rent_due_date_words",
  "lessor_bank_account",
  "lessor_bank_ifsc",
  "lessor_bank_name",
  "escalation_percentage",
  "escalation_percentage_words",
  "escalation_period_months",
  "escalation_period_words",
  "late_payment_interest_rate",
  "security_deposit_amount",
  "security_deposit_words",
  "security_deposit_months",
  "security_deposit_months_words",
  "security_deposit_top_up_months",
  "security_deposit_top_up_words",
  "stamp_duty_bearer",
  "lessee_public_liability_insurance",
  "force_majeure_months",
  "force_majeure_months_words",
  "termination_notice_months",
  "termination_notice_months_words",
  "rent_default_months",
  "rent_default_months_words",
  "arbitration_city",
  "jurisdiction_city",
  "lessor_notice_address",
  "lessor_notice_attention",
  "lessor_notice_email",
  "lessee_notice_address",
  "lessee_notice_attention",
  "lessee_notice_email",
];

// ---------------------------------------------------------------------------
// Helper: generate variableSchema from variable list
// ---------------------------------------------------------------------------

function buildSchema(variables: string[]): VariableField[] {
  return variables.map((v) => ({
    key: v,
    label: v
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    type: v.toLowerCase().includes("date") ? ("date" as const) : ("text" as const),
  }));
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const BUILT_IN_TEMPLATES: BuiltInTemplate[] = [
  {
    slug: "nda-mutual",
    title: "Mutual Non-Disclosure Agreement (NDA)",
    category: "NDA",
    jurisdiction: "India",
    description:
      "Bilateral NDA for two parties exploring a business relationship. Covers confidentiality, IP ownership, data protection (DPDPA 2023), and arbitration.",
    originalText: NDA_TEXT,
    variables: NDA_VARIABLES,
    variableSchema: buildSchema(NDA_VARIABLES),
  },
  {
    slug: "employment-agreement",
    title: "Employment Agreement",
    category: "Employment Agreement",
    jurisdiction: "India",
    description:
      "Comprehensive appointment-cum-employment contract with probation, CTC structure, IP assignment, non-solicitation (Section 27 compliant), and POSH.",
    originalText: EMPLOYMENT_TEXT,
    variables: EMPLOYMENT_VARIABLES,
    variableSchema: buildSchema(EMPLOYMENT_VARIABLES),
  },
  {
    slug: "vendor-agreement",
    title: "Vendor Agreement (Goods & Services)",
    category: "Service Agreement",
    jurisdiction: "India",
    description:
      "Supply/services agreement with GST invoicing, MSME compliance, SLA schedules, IP assignment, data protection, and liquidated damages.",
    originalText: VENDOR_TEXT,
    variables: VENDOR_VARIABLES,
    variableSchema: buildSchema(VENDOR_VARIABLES),
  },
  {
    slug: "retainer-agreement",
    title: "Retainer Agreement (Professional Services)",
    category: "Service Agreement",
    jurisdiction: "India",
    description:
      "Retainership engagement for consultants/professionals. Covers monthly fees, included hours, conflict of interest, attorney-client privilege, and MSME compliance.",
    originalText: RETAINER_TEXT,
    variables: RETAINER_VARIABLES,
    variableSchema: buildSchema(RETAINER_VARIABLES),
  },
  {
    slug: "commercial-lease-deed",
    title: "Commercial Lease Deed",
    category: "Lease Agreement",
    jurisdiction: "India",
    description:
      "Standard commercial lease for office/retail premises. Covers fit-out period, lock-in, rent escalation, security deposit, maintenance, force majeure, and stamp duty compliance.",
    originalText: LEASE_TEXT,
    variables: LEASE_VARIABLES,
    variableSchema: buildSchema(LEASE_VARIABLES),
  },
];
