FROM php:8.3.22-apache-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends git libicu-dev libpq-dev libzip-dev libxml2-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev libonig-dev libcurl4-openssl-dev unzip ca-certificates \
 && docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install -j2 intl pgsql pdo_pgsql zip soap gd exif opcache mysqli mbstring curl \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --quiet --depth 1 --branch v5.2.0 https://github.com/moodle/moodle.git /tmp/moodle \
 && cd /tmp/moodle && test "$(git rev-parse HEAD)" = c197f31fd89bf5dd5ba41661b06660167e419099 \
 && cp -a /tmp/moodle/. /var/www/html/ && rm -rf /var/www/html/.git /tmp/moodle
COPY config.php /var/www/html/config.php
COPY seed.php /opt/gradeflow/seed.php
RUN echo 'max_input_vars = 5000' > /usr/local/etc/php/conf.d/moodle.ini \
 && mkdir -p /var/moodledata && chown www-data:www-data /var/moodledata
RUN sed -i 's!/var/www/html!/var/www/html/public!g' /etc/apache2/sites-available/000-default.conf \
 && printf '<Directory /var/www/html/public>\nAllowOverride All\nRequire all granted\n</Directory>\n' > /etc/apache2/conf-available/moodle.conf \
 && a2enconf moodle && a2enmod rewrite
