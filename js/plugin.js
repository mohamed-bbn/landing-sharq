$(window).on("load", function() {
    const $window = $(window);

    // Sticky Header
    // $window.on("scroll", function() {
    //     if ($window.scrollTop() > 1) {
    //         $(".header").addClass("sticky");
    //     } else {
    //         $(".header").removeClass("sticky");
    //     }
    // });


    // Menu, Drawer & Unified Smooth Scroll
    (function() {
        const $links = $(".menu-body .nav-link");
        const sections = Array.from(document.querySelectorAll("section[id]"));
        const $drawer = $(".menu-drawer");
        const $overlay = $(".overlay");
        const $scrollTopBtn = $(".scrollTopBtn");

        let scrollRafId = null;

        function getScrollContainer() {
            return document.scrollingElement || document.documentElement;
        }

        function getScrollY() {
            const el = getScrollContainer();
            return Math.max(
                window.scrollY || 0,
                window.pageYOffset || 0,
                document.documentElement.scrollTop || 0,
                document.body ? document.body.scrollTop : 0,
                el ? el.scrollTop : 0
            );
        }

        function setScrollY(y) {
            const val = Math.max(0, Math.round(y));
            const el = getScrollContainer();
            if (el) el.scrollTop = val;
            if (document.body) document.body.scrollTop = val;
            document.documentElement.scrollTop = val;
            window.scrollTo(0, val);
        }

        function cancelSmoothScroll() {
            if (scrollRafId !== null) {
                cancelAnimationFrame(scrollRafId);
                scrollRafId = null;
            }
        }

        ["wheel", "touchstart", "keydown"].forEach(function(evtName) {
            window.addEventListener(evtName, cancelSmoothScroll, { passive: true });
        });

        function getHeaderOffset() {
            const header = document.querySelector("header");
            if (!header) return 0;
            const pos = window.getComputedStyle(header).position;
            return (pos === "fixed" || pos === "sticky") ? header.offsetHeight : 0;
        }

        function forceSmoothScrollTo(targetY, duration = 450) {
            cancelSmoothScroll();

            const el = getScrollContainer();
            const prevBehavior = el ? el.style.scrollBehavior : "";
            if (el) el.style.scrollBehavior = "auto";

            const maxScroll = Math.max(
                0,
                (el ? el.scrollHeight : document.documentElement.scrollHeight) - window.innerHeight
            );
            const startY = getScrollY();
            const endY = Math.max(0, Math.min(targetY, maxScroll));
            const diff = endY - startY;

            if (Math.abs(diff) < 2) {
                if (el) el.style.scrollBehavior = prevBehavior;
                return;
            }

            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                setScrollY(endY);
                if (el) el.style.scrollBehavior = prevBehavior;
                return;
            }

            const startTime = performance.now();

            function step(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const ease = progress < 0.5 ?
                    4 * progress * progress * progress :
                    1 - Math.pow(-2 * progress + 2, 3) / 2;

                setScrollY(startY + diff * ease);

                if (progress < 1) {
                    scrollRafId = requestAnimationFrame(step);
                } else {
                    scrollRafId = null;
                    if (el) el.style.scrollBehavior = prevBehavior;
                }
            }

            scrollRafId = requestAnimationFrame(step);
        }

        const toggleDrawer = (isOpen) => {
            $drawer.toggleClass("active", isOpen);
            $overlay.toggleClass("show", isOpen);
            $("body").toggleClass("drawer-open", isOpen);
        };

        $(".iconmenu").on("click", () => toggleDrawer(true));
        $(".closeDrawerBtn, .overlay").on("click", () => toggleDrawer(false));

        function setActive(id) {
            if (!id) return;
            $links.removeClass("active");
            $links.filter(`[href="#${id}"], [href$="#${id}"]`).addClass("active");
        }

        $links.on("click", function(e) {
            const href = $(this).attr("href") || "";
            const hashIndex = href.indexOf("#");

            if (hashIndex !== -1) {
                const id = href.slice(hashIndex + 1);
                const targetEl = document.getElementById(id);

                if (targetEl) {
                    const linkPath = href.split("#")[0];
                    const currentPath = window.location.pathname;
                    const samePage = !href.startsWith("http") &&
                        (!linkPath || currentPath === linkPath || currentPath.endsWith("/" + linkPath));

                    if (samePage) {
                        e.preventDefault();
                        const headerOffset = getHeaderOffset();
                        const targetY = targetEl.getBoundingClientRect().top + getScrollY() - headerOffset;

                        setActive(id);
                        forceSmoothScrollTo(targetY);
                    }
                }
            }

            if ($drawer.hasClass("active") || window.innerWidth <= 991) {
                toggleDrawer(false);
            }
        });

        if ($links.length && sections.length && "IntersectionObserver" in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    const visible = entries
                        .filter((entry) => entry.isIntersecting)
                        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

                    if (visible.length) {
                        setActive(visible[0].target.id);
                    }
                }, {
                    rootMargin: "-20% 0px -65% 0px",
                    threshold: 0
                }
            );

            sections.forEach((sec) => observer.observe(sec));

            const initialHash = window.location.hash.replace(/^#/, "");
            if (initialHash) {
                setActive(initialHash);
            }
        }

        let scrollTicking = false;

        function updateScrollBtn() {
            if ($scrollTopBtn.length) {
                $scrollTopBtn.toggleClass("show", getScrollY() > 800);
            }
            scrollTicking = false;
        }

        $window.on("scroll", function() {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(updateScrollBtn);
            }
        });

        updateScrollBtn();

        $scrollTopBtn.off("click").on("click", function(e) {
            e.preventDefault();
            forceSmoothScrollTo(0);
        });
    })();

    // FAQ Single-Open Accordion
    $(".faq-header").on("click", function() {
        const parentCard = $(this).closest(".faq-card");
        const isAlreadyOpen = parentCard.hasClass("active");

        $(".faq-card").not(parentCard).removeClass("active").find(".faq-body").slideUp(220);

        if (isAlreadyOpen) {
            parentCard.removeClass("active");
            parentCard.find(".faq-body").slideUp(220);
        } else {
            parentCard.addClass("active");
            parentCard.find(".faq-body").slideDown(220);
        }
    });

    // Number Counters
    (function() {
        const $grid = $(".stats-grid");
        const $counters = $(".stat-value");
        let hasAnimated = false;

        function runCounters() {
            if (hasAnimated || !$counters.length) return;
            hasAnimated = true;

            $counters.each(function() {
                const $el = $(this);
                const target = parseInt($el.data("target"), 10) || 0;

                $({ count: 0 }).animate({ count: target }, {
                    duration: 1400,
                    easing: "swing",
                    step: function(now) {
                        $el.text(Math.floor(now));
                    },
                    complete: function() {
                        $el.text(target);
                    }
                });
            });
        }

        function checkScroll() {
            if (!$grid.length || hasAnimated) return;

            const windowBottom = $window.scrollTop() + $window.height();
            const gridTop = $grid.offset().top;

            if (windowBottom >= gridTop + 60) {
                runCounters();
            }
        }

        $window.on("scroll resize", checkScroll);
        checkScroll();
    })();

    // Sidebar & Score Counter
    (function() {
        $(".nav-item").on("click", function() {
            $(".nav-item").removeClass("active");
            $(this).addClass("active");
        });

        const $score = $(".score-number");
        if ($score.length) {
            const targetScore = parseInt($score.data("score"), 10) || 72;

            $({ val: 0 }).animate({ val: targetScore }, {
                duration: 1200,
                easing: "swing",
                step: function(now) {
                    $score.text(Math.floor(now));
                },
                complete: function() {
                    $score.text(targetScore);
                }
            });
        }
    })();

    // Quiz, Survey & Lead Form
    (function() {
        const $questionPages = $("#quizStage .question-page");
        const totalQuestions = $questionPages.length;
        const answers = {};
        const contextData = {};
        let currentQ = 1;

        const resultPageUrl = "result.html";

        function detectLang() {
            const htmlLang = (document.documentElement.lang || "").trim().toLowerCase();
            const htmlDir = (document.documentElement.dir || "").trim().toLowerCase();

            if (htmlLang.startsWith("ar") || htmlDir === "rtl") return "ar";
            if (htmlLang.startsWith("en") || htmlDir === "ltr") return "en";

            const savedLang = (localStorage.getItem("lang") || localStorage.getItem("siteLang") || "").trim().toLowerCase();
            return savedLang.startsWith("en") ? "en" : "ar";
        }

        const lang = detectLang();

        const i18nMap = {
            ar: {
                counter: (curr, total) => `${curr} من ${total}`,
                next: "السؤال التالي",
                finish: "إنهاء التقييم",
                back: "رجوع"
            },
            en: {
                counter: (curr, total) => `${curr} of ${total}`,
                next: "Next question",
                finish: "Finish assessment",
                back: "Back"
            }
        };

        const i18n = i18nMap[lang] || i18nMap.ar;

        if ($("#introTotal").length) {
            $("#introTotal").text(totalQuestions);
        }

        function setActiveStep(stepNum) {
            const $steps = $(".steps-list .step-item");
            if (!$steps.length) return;

            $steps.removeClass("active");
            $steps.filter(`[data-step="${stepNum}"]`).addClass("active");
        }

        function renderQuestion(qNum) {
            if (!totalQuestions) return;

            currentQ = Math.min(Math.max(parseInt(qNum, 10) || 1, 1), totalQuestions);
            const $page = $questionPages.filter(`[data-q="${currentQ}"]`);
            if (!$page.length) return;

            const category = $page.attr(`data-category-${lang}`) || $page.attr("data-category") || "";

            $questionPages.hide();
            $page.fadeIn(180);

            $("#questionCounter").text(i18n.counter(currentQ, totalQuestions));
            $("#questionCategory").text(category);
            $("#progressFill").css("width", ((currentQ / totalQuestions) * 100) + "%");

            const hasAnswer = Boolean(answers[currentQ]);
            $("#nextBtn").prop("disabled", !hasAnswer);
            $("#nextBtnText").text(currentQ === totalQuestions ? i18n.finish : i18n.next);
            $("#prevBtnText").text(i18n.back);
        }

        $("#startBtn").on("click", function() {
            $("#introBox").hide();
            setActiveStep(1);
            $("#quizStage").css("display", "flex").hide().fadeIn(200);
            renderQuestion(1);
        });

        $("#quizStage").on("click", ".question-page .option-card", function() {
            const $card = $(this);
            const $page = $card.closest(".question-page");
            const qNum = parseInt($page.attr("data-q"), 10);
            if (!qNum) return;

            $page.find(".option-card").removeClass("selected");
            $card.addClass("selected");

            answers[qNum] = {
                val: $card.attr("data-val") || $card.data("val") || "",
                category: $page.attr(`data-category-${lang}`) || $page.attr("data-category") || ""
            };

            if (qNum === currentQ) {
                $("#nextBtn").prop("disabled", false);
            }
        });

        $("#nextBtn").on("click", function() {
            if ($(this).prop("disabled")) return;

            if (currentQ < totalQuestions) {
                renderQuestion(currentQ + 1);
            } else {
                $("#quizStage").hide();
                setActiveStep(2);
                $("#survey-container").css("display", "block").hide().fadeIn(200);
                updateSurveyContinueBtn();
            }
        });

        $("#prevBtn").on("click", function() {
            if (currentQ > 1) {
                renderQuestion(currentQ - 1);
            } else {
                $("#quizStage").hide();
                $("#introBox").fadeIn(200);
            }
        });

        function updateSurveyContinueBtn() {
            const $blocks = $("#survey-container .question-block");
            const allAnswered = $blocks.length > 0 && $blocks.toArray().every(function(block) {
                return $(block).find(".option-card.selected").length > 0;
            });

            $("#continueBtn")
                .toggleClass("ready", allAnswered)
                .prop("disabled", !allAnswered);
        }

        $("#survey-container").on("click", ".question-block .option-card", function() {
            const $card = $(this);
            const $block = $card.closest(".question-block");

            $block.find(".option-card").removeClass("selected");
            $card.addClass("selected");
            updateSurveyContinueBtn();
        });

        $("#backSurveyBtn").on("click", function() {
            $("#survey-container").hide();
            setActiveStep(1);
            $("#quizStage").css("display", "flex").hide().fadeIn(200);
            renderQuestion(totalQuestions);
        });

        $("#continueBtn").on("click", function() {
            if ($(this).prop("disabled")) return;

            const $goal = $('#survey-container .question-block[data-question="goal"] .option-card.selected');
            const $timeline = $('#survey-container .question-block[data-question="timeline"] .option-card.selected');
            const $role = $('#survey-container .question-block[data-question="role"] .option-card.selected');

            contextData.goal = $goal.length ? ($goal.attr("data-value") || $goal.text().trim()) : "";
            contextData.timeline = $timeline.length ? ($timeline.attr("data-value") || $timeline.text().trim()) : "";
            contextData.role = $role.length ? ($role.attr("data-value") || $role.text().trim()) : "";
            contextData.url = ($("#survey-container .url-field-wrap input").val() || "").trim();
            contextData.lang = lang;

            if (contextData.url && !$("#websiteUrl").val().trim()) {
                $("#websiteUrl").val(contextData.url);
            }

            try {
                localStorage.setItem("surveyContext", JSON.stringify(contextData));
            } catch (e) {}

            $("#survey-container").hide();
            setActiveStep(3);
            $("#leadForm").closest(".lead-form-container, div").first().css("display", "block").hide().fadeIn(200);
        });

        const $leadForm = $("#leadForm");

        $("#phoneNumber").on("input", function() {
            this.value = this.value.replace(/[^0-9]/g, "");
            if ($(this).val().trim()) {
                $(this).removeClass("is-invalid has-error");
                $("#phoneBox").removeClass("is-invalid has-error");
                $(this).closest(".field-group").find(".field-error").hide();
            }
        });

        $leadForm.on("input change", ".required-field", function() {
            const $input = $(this);
            if ($input.val().trim()) {
                $input.removeClass("is-invalid has-error").closest(".field-group").find(".field-error").hide();
            }
        });

        $("#sendEmailCheck").on("change", function() {
            if ($(this).is(":checked")) {
                $("#emailCheckError").hide();
            }
        });

        $("#backBtn").on("click", function() {
            $leadForm.closest(".lead-form-container, div").first().hide();
            setActiveStep(2);
            $("#survey-container").css("display", "block").hide().fadeIn(200);
        });

        $leadForm.on("submit", function(e) {
            e.preventDefault();

            const fullName = ($("#fullName").val() || "").trim();
            const companyName = ($("#companyName").val() || "").trim();
            const workEmail = ($("#workEmail").val() || "").trim();
            const phoneNumber = ($("#phoneNumber").val() || "").trim();
            const jobTitle = ($("#jobTitle").val() || "").trim();
            let websiteUrl = ($("#websiteUrl").val() || "").trim();
            const sendEmailCheck = $("#sendEmailCheck").is(":checked");
            const contactTeamCheck = $("#contactTeamCheck").is(":checked");

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            let isValid = true;

            $leadForm.find(".field-error").hide();
            $leadForm.find(".is-invalid, .has-error").removeClass("is-invalid has-error");

            if (!fullName) {
                $("#fullName").addClass("is-invalid has-error").closest(".field-group").find(".field-error").show();
                isValid = false;
            }

            if (!companyName) {
                $("#companyName").addClass("is-invalid has-error").closest(".field-group").find(".field-error").show();
                isValid = false;
            }

            if (!workEmail || !emailRegex.test(workEmail)) {
                $("#workEmail").addClass("is-invalid has-error").closest(".field-group").find(".field-error").show();
                isValid = false;
            }

            if (!phoneNumber) {
                $("#phoneNumber").addClass("is-invalid has-error").closest(".field-group").find(".field-error").show();
                $("#phoneBox").addClass("is-invalid has-error");
                isValid = false;
            }

            if (!websiteUrl) {
                $("#websiteUrl").addClass("is-invalid has-error").closest(".field-group").find(".field-error").show();
                isValid = false;
            } else if (!/^https?:\/\//i.test(websiteUrl)) {
                websiteUrl = "https://" + websiteUrl;
                $("#websiteUrl").val(websiteUrl);
            }

            if (!sendEmailCheck) {
                $("#emailCheckError").show();
                isValid = false;
            }

            if (!isValid) {
                const $firstError = $leadForm.find(".is-invalid, .has-error, .field-error:visible").first();
                if ($firstError.length) {
                    $("html, body").animate({
                        scrollTop: Math.max($firstError.offset().top - 100, 0)
                    }, 200);
                }
                return;
            }

            const dialCode = ($(".dial-code").text() || "+974").trim();
            const payload = {
                lang: lang,
                answers: answers,
                context: contextData,
                lead: {
                    fullName: fullName,
                    companyName: companyName,
                    workEmail: workEmail,
                    phone: `${dialCode} ${phoneNumber}`,
                    jobTitle: jobTitle,
                    websiteUrl: websiteUrl,
                    sendEmail: sendEmailCheck,
                    contactTeam: contactTeamCheck
                },
                submittedAt: new Date().toISOString()
            };

            try {
                localStorage.setItem("marketingDiagnosisData", JSON.stringify(payload));
            } catch (err) {}

            setActiveStep(4);
            window.location.href = resultPageUrl;
        });

        updateSurveyContinueBtn();
    })();

    // Bilingual Booking Calendar
    (function() {
        const arMonths = [
            "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
        ];
        const enMonths = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        const enShortMonths = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        const enWeekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const arWeekdays = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

        function detectLang() {
            const htmlDir = (document.documentElement.dir || "").trim().toLowerCase();
            const bodyDir = (document.body.dir || "").trim().toLowerCase();
            const nearestDir = ($("#daysGrid").closest("[dir]").attr("dir") || "").trim().toLowerCase();
            const dir = htmlDir || nearestDir || bodyDir;

            if (dir === "rtl") return "ar";
            if (dir === "ltr") return "en";

            const htmlLang = (document.documentElement.lang || "").trim().toLowerCase();
            if (htmlLang.startsWith("ar")) return "ar";
            if (htmlLang.startsWith("en")) return "en";

            return "ar";
        }

        const lang = detectLang();

        const i18n = {
            ar: {
                selectedDate: (dateStr) => `التاريخ المحدد: ${dateStr}`,
                confirmBooking: (dateStr, time) =>
                    `تم اختيار الموعد: <strong>${dateStr}</strong> الساعة <strong>${time}</strong>.`
            },
            en: {
                selectedDate: (dateStr) => `Selected date: ${dateStr}`,
                confirmBooking: (dateStr, time) =>
                    `Appointment selected: <strong>${dateStr}</strong> at <strong>${time}</strong>.`
            }
        }[lang];

        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        const currentDay = today.getDate();

        const months = [];
        const years = [currentYear, currentYear + 1];

        years.forEach(function(year) {
            for (let m = 0; m < 12; m++) {
                const daysInMonth = new Date(year, m + 1, 0).getDate();
                const firstDayOffset = new Date(year, m, 1).getDay();
                months.push({
                    year: year,
                    monthIndex: m,
                    arName: `${arMonths[m]} ${year}`,
                    enName: `${enMonths[m]} ${year}`,
                    enShort: enShortMonths[m],
                    days: daysInMonth,
                    offset: firstDayOffset
                });
            }
        });

        let monthIdx = currentMonth;
        let selectedDay = currentDay;
        let selectedTime = "";

        function getDateObj(mObj, dayNum) {
            return new Date(mObj.year, mObj.monthIndex, dayNum);
        }

        function getMonthTitle(mObj) {
            return lang === "en" ? mObj.enName : mObj.arName;
        }

        function formatEnDate(mObj, dayNum) {
            const dt = getDateObj(mObj, dayNum);
            return `${enWeekdays[dt.getDay()]}, ${mObj.enShort} ${dayNum}, ${mObj.year}`;
        }

        function formatArDate(mObj, dayNum) {
            const dt = getDateObj(mObj, dayNum);
            return `${arWeekdays[dt.getDay()]} ${dayNum} ${mObj.arName}`;
        }

        function formatDate(mObj, dayNum) {
            return lang === "en" ? formatEnDate(mObj, dayNum) : formatArDate(mObj, dayNum);
        }

        function renderCalendar() {
            const current = months[monthIdx];
            $("#monthTitle").text(getMonthTitle(current));
            $("#prevMonthBtn").prop("disabled", monthIdx === 0);
            $("#nextMonthBtn").prop("disabled", monthIdx === months.length - 1);

            const $grid = $("#daysGrid").empty();

            for (let i = 0; i < current.offset; i++) {
                $grid.append('<button type="button" class="day-btn" disabled></button>');
            }

            for (let d = 1; d <= current.days; d++) {
                const isSelected = d === selectedDay ? "selected" : "";
                $grid.append(`<button type="button" class="day-btn ${isSelected}" data-day="${d}">${d}</button>`);
            }
        }

        function updateConfirmation() {
            const current = months[monthIdx];
            const formattedDate = formatDate(current, selectedDay);

            $("#selectedDateLabel").text(i18n.selectedDate(formattedDate));

            if (selectedTime) {
                $("#bookingConfirmBox")
                    .html(i18n.confirmBooking(formattedDate, selectedTime))
                    .slideDown(180);
            }
        }

        $(document).on("click", ".day-btn:not(:disabled)", function() {
            selectedDay = Number($(this).data("day"));
            $(".day-btn").removeClass("selected");
            $(this).addClass("selected");
            updateConfirmation();
        });

        $(".time-slot-btn").on("click", function() {
            selectedTime = $(this).data("time");
            $(".time-slot-btn").removeClass("active");
            $(this).addClass("active");
            updateConfirmation();
        });

        $("#nextMonthBtn").on("click", function() {
            if (monthIdx < months.length - 1) {
                monthIdx++;
                selectedDay = 1;
                renderCalendar();
                updateConfirmation();
            }
        });

        $("#prevMonthBtn").on("click", function() {
            if (monthIdx > 0) {
                monthIdx--;
                selectedDay = 1;
                renderCalendar();
                updateConfirmation();
            }
        });

        renderCalendar();
        updateConfirmation();
    })();
});