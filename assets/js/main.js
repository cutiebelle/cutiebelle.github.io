/*
	Phantom by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function($) {

	var	$window = $(window),
		$body = $('body');

	// Breakpoints.
		breakpoints({
			xlarge:   [ '1281px',  '1680px' ],
			large:    [ '981px',   '1280px' ],
			medium:   [ '737px',   '980px'  ],
			small:    [ '481px',   '736px'  ],
			xsmall:   [ '361px',   '480px'  ],
			xxsmall:  [ null,      '360px'  ]
		});

	// Play initial animations on page load.
		$window.on('load', function() {
			window.setTimeout(function() {
				$body.removeClass('is-preload');
			}, 100);
		});

	// Touch?
		if (browser.mobile)
			$body.addClass('is-touch');

	// Forms.
		var $form = $('form');

		// Auto-resizing textareas.
			$form.find('textarea').each(function() {

				var $this = $(this),
					$wrapper = $('<div class="textarea-wrapper"></div>'),
					$submits = $this.find('input[type="submit"]');

				$this
					.wrap($wrapper)
					.attr('rows', 1)
					.css('overflow', 'hidden')
					.css('resize', 'none')
					.on('keydown', function(event) {

						if (event.keyCode == 13
						&&	event.ctrlKey) {

							event.preventDefault();
							event.stopPropagation();

							$(this).blur();

						}

					})
					.on('blur focus', function() {
						$this.val($.trim($this.val()));
					})
					.on('input blur focus --init', function() {

						$wrapper
							.css('height', $this.height());

						$this
							.css('height', 'auto')
							.css('height', $this.prop('scrollHeight') + 'px');

					})
					.on('keyup', function(event) {

						if (event.keyCode == 9)
							$this
								.select();

					})
					.triggerHandler('--init');

				// Fix.
					if (browser.name == 'ie'
					||	browser.mobile)
						$this
							.css('max-height', '10em')
							.css('overflow-y', 'auto');

			});

	$(".avatar").on("click", (event) => {
		const button = event.currentTarget;
		const img = button.querySelector("img");
		const url = img.src;
		const dialog = document.getElementById("popup");
		const dialogImg = dialog.querySelector("img");
		dialogImg.src = url;
		dialog.showModal();
	});

	$(".dialog-close").on("click", () => {
		const dialog = document.getElementById("popup");
		dialog.close();
	});

	const rotators = [...document.querySelectorAll(".avatar img")]
		.map(img => {
			const variationSources = Object.entries(img.dataset)
				.filter(([key]) => key.startsWith("variation"))
				.sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
				.map(([, value]) => value);
			const sources = [img.getAttribute("src"), ...variationSources];
			return { img, sources, index: 0 };
		})
		.filter(r => r.sources.length > 1); // skip images with 0 or 1 variations

	setInterval(() => {
		for (const r of rotators) {
			r.index = (r.index + 1) % r.sources.length;
			r.img.src = r.sources[r.index];
		}
	}, 3000);
})(jQuery);

