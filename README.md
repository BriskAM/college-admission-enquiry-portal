# College Admission Enquiry Portal

A mini project for Web Technology featuring a multi-step college admission enquiry form with browser-side email integration.

## Student Details

- Institute: Maharaja Agrasen Institute of Technology
- Semester: 6th Sem
- Student ID: 00314803123
- Project Title: College Admission Enquiry Portal

## Features

- Responsive landing page and enquiry portal
- Multi-step form with validation
- Progress indicator and review section
- Email integration using EmailJS
- `mailto:` fallback if EmailJS is not configured
- Local browser history for recent enquiries

## EmailJS Setup

Update the `EMAILJS_CONFIG` object in [`script.js`](/Users/akshitmehta/Development/web-mini-project/script.js) with:

- `publicKey`
- `serviceId`
- `templateId`
- `admissionEmail`

Create an EmailJS template that accepts the submitted form fields.

## Run Locally

Open [`index.html`](/Users/akshitmehta/Development/web-mini-project/index.html) in a browser.

## Deploy To GitHub Pages

1. Push the project to a public GitHub repository.
2. In GitHub repository settings, enable GitHub Pages from the `main` branch root.
3. Your site will be published at `https://<github-username>.github.io/<repository-name>/`.
