$(window).on("load", function() {


    const $drawer = $('#mainMenuDrawer');
    const $backdrop = $('#menuBackdrop');

    function openMobileDrawer() {
        $backdrop.addClass('show');
        $drawer.addClass('open');
        $('body').css('overflow', 'hidden');
    }

    function closeMobileDrawer() {
        $drawer.removeClass('open');
        $backdrop.removeClass('show');
        $('body').css('overflow', '');
    }

    $('#openDrawerBtn').on('click', function(e) {
        e.stopPropagation();
        openMobileDrawer();
    });

    $('#closeDrawerBtn, #menuBackdrop').on('click', function() {
        closeMobileDrawer();
    });

    $(document).on('keydown', function(e) {
        if (e.key === 'Escape' && $drawer.hasClass('open')) {
            closeMobileDrawer();
        }
    });

    // FAQ Single-Open Accordion
    $('.faq-header').on('click', function() {
        const parentCard = $(this).closest('.faq-card');
        const isAlreadyOpen = parentCard.hasClass('active');

        $('.faq-card').not(parentCard).removeClass('active').find('.faq-body').slideUp(220);

        if (isAlreadyOpen) {
            parentCard.removeClass('active');
            parentCard.find('.faq-body').slideUp(220);
        } else {
            parentCard.addClass('active');
            parentCard.find('.faq-body').slideDown(220);
        }
    });

    // Smooth Scroll & Set Active Link on Click
    $('a.nav-link-custom[href^="#"]').on('click', function(e) {
        e.preventDefault();
        const targetId = $(this).attr('href');
        const target = $(targetId);

        $('.nav-link-custom').removeClass('active');
        $('.nav-link-custom[href="' + targetId + '"]').addClass('active');

        if (target.length) {
            closeMobileDrawer();
            $('html, body').animate({
                scrollTop: target.offset().top - 72
            }, 500);
        }
    });

    // ScrollSpy Active Link across Menu Sections
    function updateActiveNavOnScroll() {
        const scrollPos = $(window).scrollTop() + 160;
        const windowHeight = $(window).height();
        const docHeight = $(document).height();
        let currentId = 'areas';

        if (scrollPos + windowHeight >= docHeight + 80) {
            currentId = 'faq';
        } else {
            $('.nav-target-section').each(function() {
                const secTop = $(this).offset().top;
                const secHeight = $(this).outerHeight();
                if (scrollPos >= secTop && scrollPos < secTop + secHeight) {
                    currentId = $(this).attr('id');
                }
            });
        }

        $('.nav-link-custom').removeClass('active');
        $('.nav-link-custom[href="#' + currentId + '"]').addClass('active');
    }

    $(window).on('scroll', updateActiveNavOnScroll);
    updateActiveNavOnScroll();


    $(window).scroll(function() {
        if ($(this).scrollTop() > 800) {
            $('.scrollTopBtn').addClass('show');
        } else {
            $('.scrollTopBtn').removeClass('show');
        }
    });

    $('.scrollTopBtn').click(function() {
        $('html, body').animate({ scrollTop: 0 }, 800);
        return false;
    });



}); // END window.load