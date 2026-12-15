
/* =========================================
   PREMIUM THEME ENGINE
   Bardia Klidari Website
========================================= */

(() => {
    'use strict';

    const STORAGE_KEY = 'bardia-theme';

    const root = document.documentElement;

    const getSavedTheme = () => {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            return null;
        }
    };

    const getSystemTheme = () => {
        return window.matchMedia &&
            window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    };

    // Initialize theme before page rendering
    const savedTheme = getSavedTheme();

    const initialTheme =
        savedTheme === 'dark' || savedTheme === 'light'
            ? savedTheme
            : getSystemTheme();

    root.classList.toggle('dark', initialTheme === 'dark');
    root.style.colorScheme = initialTheme;

    // Initialize after DOM is ready
    const initializeTheme = () => {

        const desktopToggle = document.getElementById('themeToggle');
        const mobileToggle = document.getElementById('themeToggleMobile');

        const toggles = [
            desktopToggle,
            mobileToggle
        ].filter(Boolean);

        if (!toggles.length) return;

        let currentTheme = root.classList.contains('dark')
            ? 'dark'
            : 'light';

        let isAnimating = false;

        // Update both switches
        const updateSwitches = () => {

            const isDark = currentTheme === 'dark';

            toggles.forEach(toggle => {

                toggle.classList.toggle('dark', isDark);

                toggle.setAttribute(
                    'aria-checked',
                    String(isDark)
                );

                toggle.setAttribute(
                    'aria-label',
                    isDark
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'
                );

                toggle.title = isDark
                    ? 'فعال‌سازی حالت روشن'
                    : 'فعال‌سازی حالت تاریک';

            });

        };

        // Save theme
        const saveTheme = () => {
            try {
                localStorage.setItem(STORAGE_KEY, currentTheme);
            } catch (error) {
                // Theme still works without localStorage
            }
        };

        // Animate switch
        const animateSwitch = () => {

            toggles.forEach(toggle => {

                toggle.classList.remove('is-animating');

                // Restart CSS animation
                void toggle.offsetWidth;

                toggle.classList.add('is-animating');

            });

            window.setTimeout(() => {

                toggles.forEach(toggle => {
                    toggle.classList.remove('is-animating');
                });

            }, 750);

        };

        // Calculate circular reveal
        const circularReveal = async (button) => {

            if (
                !document.startViewTransition ||
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
                return;
            }

            const transition = document.startViewTransition(() => {
                applyTheme();
            });

            try {

                await transition.ready;

                const rect = button.getBoundingClientRect();

                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;

                const maxX = Math.max(x, window.innerWidth - x);
                const maxY = Math.max(y, window.innerHeight - y);

                const radius = Math.hypot(maxX, maxY);

                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${radius}px at ${x}px ${y}px)`
                        ]
                    },
                    {
                        duration: 850,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        pseudoElement: '::view-transition-new(root)'
                    }
                );

            } catch (error) {
                // Browser fallback: theme has already changed
            }

        };

        // Apply theme
        const applyTheme = () => {

            const isDark = currentTheme === 'dark';

            root.classList.toggle('dark', isDark);

            root.style.colorScheme = currentTheme;

            updateSwitches();

            saveTheme();

        };

        // Main theme change
        const changeTheme = async (button) => {

            if (isAnimating) return;

            isAnimating = true;

            currentTheme = currentTheme === 'dark'
                ? 'light'
                : 'dark';

            animateSwitch();

            try {

                if (
                    document.startViewTransition &&
                    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ) {

                    await circularReveal(button);

                } else {

                    applyTheme();

                }

            } finally {

                isAnimating = false;

            }

        };

        // Desktop and mobile event listeners
        toggles.forEach(toggle => {

            toggle.addEventListener('click', () => {
                changeTheme(toggle);
            });

        });

        // Initial state
        updateSwitches();

        // Follow system changes only when user has no saved preference
        if (window.matchMedia) {

            const systemPreference = window.matchMedia(
                '(prefers-color-scheme: dark)'
            );

            systemPreference.addEventListener('change', event => {

                if (getSavedTheme() === 'dark' ||
                    getSavedTheme() === 'light') {
                    return;
                }

                currentTheme = event.matches ? 'dark' : 'light';

                applyTheme();

            });

        }

    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeTheme);
    } else {
        initializeTheme();
    }

})();
