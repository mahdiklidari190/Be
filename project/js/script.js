"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. Assessment Elements
    // ==========================================

    const form = document.getElementById("assessmentForm");
    const progressBar = document.getElementById("progressBar");
    const questionCounter = document.getElementById("questionCounter");

    const resultBox = document.getElementById("resultBox");
    const resultIcon = document.getElementById("resultIcon");
    const resultTitle = document.getElementById("resultTitle");
    const resultDescription = document.getElementById("resultDescription");
    const resultAdvice = document.getElementById("resultAdvice");

    const retryButton = document.getElementById("retryAssessment");

    const totalQuestions = 10;

    if (!form || !progressBar || !questionCounter ||
        !resultBox || !resultIcon || !resultTitle ||
        !resultDescription || !resultAdvice) {
        console.error("Assessment initialization failed: Required elements are missing.");
    } else {

        // ==========================================
        // 2. Get Answers
        // ==========================================

        function getAnswer(number) {
            const selected = form.querySelector(
                `input[name="q${number}"]:checked`
            );

            return selected ? selected.value : null;
        }

        function getAnsweredCount() {
            let count = 0;

            for (let i = 1; i <= totalQuestions; i++) {
                if (getAnswer(i) !== null) {
                    count++;
                }
            }

            return count;
        }

        // ==========================================
        // 3. Progress Bar
        // ==========================================

        function updateProgress() {
            const answered = getAnsweredCount();
            const percentage = (answered / totalQuestions) * 100;

            progressBar.style.width = `${percentage}%`;
            questionCounter.textContent = `${answered} از ${totalQuestions}`;
            progressBar.setAttribute("aria-valuenow", String(answered));
        }

        // ==========================================
        // 4. Result Renderer
        // ==========================================

        function createAdvice(text) {
            const paragraph = document.createElement("p");
            paragraph.textContent = text;
            return paragraph;
        }

        function displayResult({
            icon,
            title,
            description,
            advice,
            type = "normal"
        }) {
            resultIcon.replaceChildren();

            const iconElement = document.createElement("i");
            iconElement.className = `fa-solid ${icon}`;
            resultIcon.appendChild(iconElement);

            resultTitle.textContent = title;
            resultDescription.textContent = description;

            resultAdvice.replaceChildren();

            advice.forEach((item) => {
                resultAdvice.appendChild(createAdvice(item));
            });

            const themes = {
                normal: {
                    background: "#f3f8ff",
                    border: "#dceaff",
                    iconBackground: "#e3efff",
                    iconColor: "#1265d8"
                },

                warning: {
                    background: "#fff5f5",
                    border: "#ffd6d6",
                    iconBackground: "#ffe4e4",
                    iconColor: "#dc3545"
                },

                success: {
                    background: "#effaf4",
                    border: "#cceedd",
                    iconBackground: "#d9f5e6",
                    iconColor: "#169b69"
                }
            };

            const theme = themes[type] || themes.normal;

            resultBox.style.background = theme.background;
            resultBox.style.borderColor = theme.border;

            resultIcon.style.background = theme.iconBackground;
            resultIcon.style.color = theme.iconColor;

            resultBox.hidden = false;

            resultBox.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            resultTitle.setAttribute("tabindex", "-1");
            resultTitle.focus({ preventScroll: true });
        }

        // ==========================================
        // 5. Assessment Algorithm
        // ==========================================

        function evaluateAnswers() {

            let fluScore = 0;
            let coldScore = 0;

            const answers = {};

            for (let i = 1; i <= totalQuestions; i++) {
                answers[`q${i}`] = getAnswer(i);
            }

            // --------------------------------------
            // Emergency Warning - Question 9
            // --------------------------------------

            if (answers.q9 === "yes") {

                displayResult({
                    icon: "fa-triangle-exclamation",

                    title: "نیاز به ارزیابی فوری پزشکی",

                    description:
                        "پاسخ شما نشان می‌دهد که حداقل یکی از علائم هشدار را دارید.",

                    advice: [
                        "در صورت تنگی نفس، درد یا فشار قفسه سینه، گیجی شدید، تشنج یا کم‌آبی شدید، فوراً به خدمات اورژانسی مراجعه کنید.",
                        "برای ارزیابی پزشکی منتظر تکمیل دوره بیماری نمانید."
                    ],

                    type: "warning"
                });

                return;
            }

            // --------------------------------------
            // Question 1: Symptom Onset
            // --------------------------------------

            if (answers.q1 === "sudden") {
                fluScore += 3;
            } else if (answers.q1 === "gradual") {
                coldScore += 2;
            }

            // --------------------------------------
            // Question 2: Fever
            // --------------------------------------

            if (answers.q2 === "yes") {
                fluScore += 3;
            }

            // --------------------------------------
            // Question 3: Chills
            // --------------------------------------

            if (answers.q3 === "yes") {
                fluScore += 2;
            }

            // --------------------------------------
            // Question 4: Muscle Pain
            // --------------------------------------

            if (answers.q4 === "high") {
                fluScore += 3;
            } else if (answers.q4 === "low") {
                fluScore += 1;
            }

            // --------------------------------------
            // Question 5: Fatigue
            // --------------------------------------

            if (answers.q5 === "high") {
                fluScore += 3;
            } else if (answers.q5 === "low") {
                fluScore += 1;
            }

            // --------------------------------------
            // Question 6: Headache
            // --------------------------------------

            if (answers.q6 === "yes") {
                fluScore += 1;
            }

            // --------------------------------------
            // Question 7: Cough / Sore Throat
            // --------------------------------------

            if (answers.q7 === "yes") {
                fluScore += 1;
            }

            // --------------------------------------
            // Question 8: Nasal Symptoms
            // --------------------------------------

            if (answers.q8 === "yes") {
                coldScore += 2;
            }

            // --------------------------------------
            // Question 10: High Risk
            // --------------------------------------

            const highRisk = answers.q10 === "yes";

            const advice = [];

            if (highRisk) {
                advice.push(
                    "با توجه به قرار گرفتن در گروه پرخطر، حتی در صورت خفیف بودن علائم، برای دریافت راهنمایی پزشکی زودهنگام با پزشک تماس بگیرید."
                );
            }

            advice.push(
                "استراحت کنید، مایعات کافی مصرف کنید و توصیه‌های بهداشتی را رعایت کنید."
            );

            advice.push(
                "در صورت شدید شدن علائم، ادامه‌دار بودن بیماری یا بدتر شدن وضعیت پس از بهبود اولیه، ارزیابی پزشکی لازم است."
            );

            // --------------------------------------
            // Final Result
            // --------------------------------------

            if (fluScore >= coldScore + 3) {

                displayResult({
                    icon: "fa-virus",

                    title: "الگوی علائم بیشتر با آنفلوانزا سازگار است",

                    description:
                        "پاسخ‌های شما برخی ویژگی‌های رایج آنفلوانزا مانند شروع ناگهانی، تب، لرز یا بدن‌درد را نشان می‌دهند.",

                    advice,

                    type: "normal"
                });

            } else if (coldScore >= fluScore + 2) {

                displayResult({
                    icon: "fa-head-side-cough",

                    title: "الگوی علائم بیشتر با سرماخوردگی سازگار است",

                    description:
                        "پاسخ‌های شما بیشتر با الگوی معمول سرماخوردگی، مانند شروع تدریجی یا علائم بینی، همخوانی دارند.",

                    advice,

                    type: "success"
                });

            } else {

                displayResult({
                    icon: "fa-stethoscope",

                    title: "الگوی علائم مشخص نیست",

                    description:
                        "پاسخ‌های شما برای تمایز میان آنفلوانزا و سرماخوردگی کافی نیستند و ممکن است با بیماری‌های تنفسی دیگر نیز همپوشانی داشته باشند.",

                    advice,

                    type: "normal"
                });
            }
        }

        // ==========================================
        // 6. Input Change
        // ==========================================

        form.addEventListener("change", (event) => {

            if (event.target.matches('input[type="radio"]')) {
                updateProgress();

                // Hide old result after changing an answer
                resultBox.hidden = true;
            }

        });

        // ==========================================
        // 7. Form Submission
        // ==========================================

        form.addEventListener("submit", (event) => {

            event.preventDefault();

            const answered = getAnsweredCount();

            if (answered !== totalQuestions) {

                const firstUnanswered = Array
                    .from({ length: totalQuestions }, (_, index) => index + 1)
                    .find((number) => getAnswer(number) === null);

                alert(
                    `لطفاً به همه پرسش‌ها پاسخ دهید. پرسش شماره ${firstUnanswered} بدون پاسخ است.`
                );

                const target = form.querySelector(
                    `input[name="q${firstUnanswered}"]`
                );

                if (target) {
                    target.closest(".question").scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    target.focus({ preventScroll: true });
                }

                return;
            }

            evaluateAnswers();

        });

        // ==========================================
        // 8. Reset Form
        // ==========================================

        form.addEventListener("reset", () => {

            setTimeout(() => {
                updateProgress();
                resultBox.hidden = true;
            }, 0);

        });

        // ==========================================
        // 9. Retry Assessment
        // ==========================================

        if (retryButton) {

            retryButton.addEventListener("click", () => {

                form.reset();

                resultBox.hidden = true;

                document.getElementById("assessment").scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            });

        }

        // Initial State
        updateProgress();

    }

    // ==========================================
    // 10. Scroll Reveal Animation
    // ==========================================

    function initializeAnimations() {

        const animatedElements = document.querySelectorAll(
            ".info-card, .transmission-card, .prevention-card"
        );

        if (!animatedElements.length) {
            return;
        }

        // Respect reduced-motion preference
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reduceMotion || !("IntersectionObserver" in window)) {
            return;
        }

        animatedElements.forEach((element) => {

            element.style.opacity = "0";
            element.style.transform = "translateY(22px)";
            element.style.transition =
                "opacity 0.6s ease, transform 0.6s ease";

        });

        const observer = new IntersectionObserver(
            (entries, currentObserver) => {

                entries.forEach((entry) => {

                    if (entry.isIntersecting) {

                        entry.target.style.opacity = "1";
                        entry.target.style.transform = "translateY(0)";

                        currentObserver.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

        animatedElements.forEach((element) => {
            observer.observe(element);
        });

    }

    initializeAnimations();

    // ==========================================
    // 11. FAQ Interaction
    // ==========================================

    const faqItems = document.querySelectorAll(".faq-list details");

    faqItems.forEach((item) => {

        item.addEventListener("toggle", () => {

            if (!item.open) {
                return;
            }

            faqItems.forEach((otherItem) => {

                if (otherItem !== item) {
                    otherItem.open = false;
                }

            });

        });

    });

    // ==========================================
    // 12. Smooth Anchor Navigation
    // ==========================================

    document.querySelectorAll('a[href^="#"]').forEach((link) => {

        link.addEventListener("click", (event) => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") {
                return;
            }

            const target = document.querySelector(targetId);

            if (!target) {
                return;
            }

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

    console.log("Influenza website JavaScript initialized successfully.");

});
