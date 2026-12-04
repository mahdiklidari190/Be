"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("assessmentForm");
    const progressBar = document.getElementById("progressBar");
    const questionCounter = document.getElementById("questionCounter");

    const resultBox = document.getElementById("resultBox");
    const resultIcon = document.getElementById("resultIcon");
    const resultTitle = document.getElementById("resultTitle");
    const resultDescription = document.getElementById("resultDescription");
    const resultAdvice = document.getElementById("resultAdvice");

    const retryButton = document.getElementById("retryAssessment");

    if (!form || !progressBar || !questionCounter || !resultBox) {
        console.error("Assessment elements could not be found.");
        return;
    }

    const totalQuestions = 10;

    function getAnswer(questionNumber) {
        const selected = form.querySelector(
            `input[name="q${questionNumber}"]:checked`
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

    function updateProgress() {
        const answered = getAnsweredCount();
        const percentage = (answered / totalQuestions) * 100;

        progressBar.style.width = `${percentage}%`;
        questionCounter.textContent = `${answered} از ${totalQuestions}`;
    }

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

        const colors = {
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

        const selectedColor = colors[type] || colors.normal;

        resultBox.style.background = selectedColor.background;
        resultBox.style.borderColor = selectedColor.border;

        resultIcon.style.background = selectedColor.iconBackground;
        resultIcon.style.color = selectedColor.iconColor;

        resultBox.hidden = false;

        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    function evaluateAnswers() {
        let fluScore = 0;
        let coldScore = 0;

        const answers = {};

        for (let i = 1; i <= totalQuestions; i++) {
            answers[`q${i}`] = getAnswer(i);
        }

        // سؤال 9: علائم هشدار
        if (answers.q9 === "yes") {
            displayResult({
                icon: "fa-triangle-exclamation",
                title: "نیاز به ارزیابی فوری پزشکی",
                description:
                    "پاسخ شما نشان می‌دهد که حداقل یکی از علائم هشدار را دارید.",
                advice: [
                    "در صورت تنگی نفس، درد یا فشار قفسه سینه، گیجی شدید، تشنج یا کم‌آبی شدید، فوراً به خدمات اورژانسی مراجعه کنید.",
                    "این نتیجه را به تأخیر نیندازید و برای ارزیابی پزشکی اقدام کنید."
                ],
                type: "warning"
            });

            return;
        }

        // شروع بیماری
        if (answers.q1 === "sudden") {
            fluScore += 3;
        } else if (answers.q1 === "gradual") {
            coldScore += 2;
        }

        // تب
        if (answers.q2 === "yes") {
            fluScore += 3;
        }

        // لرز
        if (answers.q3 === "yes") {
            fluScore += 2;
        }

        // بدن درد
        if (answers.q4 === "high") {
            fluScore += 3;
        } else if (answers.q4 === "low") {
            fluScore += 1;
        }

        // خستگی
        if (answers.q5 === "high") {
            fluScore += 3;
        } else if (answers.q5 === "low") {
            fluScore += 1;
        }

        // سردرد
        if (answers.q6 === "yes") {
            fluScore += 1;
        }

        // سرفه و گلودرد
        if (answers.q7 === "yes") {
            fluScore += 1;
        }

        // علائم بینی
        if (answers.q8 === "yes") {
            coldScore += 2;
        }

        // گروه پرخطر
        const highRisk = answers.q10 === "yes";

        const advice = [];

        if (highRisk) {
            advice.push(
                "با توجه به قرار گرفتن در گروه پرخطر، حتی در صورت خفیف بودن علائم، برای دریافت راهنمایی پزشکی زودهنگام با پزشک تماس بگیرید."
            );
        }

        advice.push(
            "استراحت کنید، مایعات کافی مصرف کنید و از تماس نزدیک با دیگران تا زمان بهبود و رعایت توصیه‌های بهداشتی خودداری کنید."
        );

        advice.push(
            "اگر علائم شدید شدند، ادامه پیدا کردند یا پس از بهبود دوباره بدتر شدند، ارزیابی پزشکی لازم است."
        );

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

    // تغییر پاسخ‌ها و به‌روزرسانی نوار پیشرفت
    form.addEventListener("change", (event) => {
        if (event.target.matches('input[type="radio"]')) {
            updateProgress();
        }
    });

    // ارسال پرسش‌نامه
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const answered = getAnsweredCount();

        if (answered !== totalQuestions) {
            const firstUnanswered = Array.from(
                { length: totalQuestions },
                (_, index) => index + 1
            ).find((number) => getAnswer(number) === null);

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
            }

            return;
        }

        evaluateAnswers();
    });

    // پاک کردن پاسخ‌ها
    form.addEventListener("reset", () => {
        setTimeout(() => {
            updateProgress();
            resultBox.hidden = true;
        }, 0);
    });

    // شروع دوباره ارزیابی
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

    // مقداردهی اولیه
    updateProgress();

    // انیمیشن ورود بخش‌ها در صورت پشتیبانی مرورگر
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        currentObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12
            }
        );

        document.querySelectorAll(
            ".info-card, .transmission-card, .prevention-card"
        ).forEach((element) => {
            element.classList.add("animate-ready");
            observer.observe(element);
        });
    }
});
