FROM php:8.2-apache

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libpq-dev \
    libfreetype6-dev \
    libjpeg62-turbo-dev \
    libzip-dev

# Clear cache
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Install PHP extensions
RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        pdo_pgsql \
        mbstring \
        exif \
        pcntl \
        bcmath \
        gd \
        zip

# Get latest Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /app


# Copy existing application directory
COPY . .


# Copy .env.example to .env
RUN cp .env.example .env

# Copy existing application directory
COPY . /app

# Create storage directory structure
RUN mkdir -p /app/storage/framework/{sessions,views,cache} \
    && mkdir -p /app/storage/logs \
    && mkdir -p /app/bootstrap/cache \
    && mkdir -p /app/public/storage \
    && mkdir -p /app/storage/app/public

# Install PHP dependencies
RUN composer install --no-interaction --no-dev --optimize-autoloader

# Set proper permissions
RUN chown -R www-data:www-data /app \
    && chmod -R 775 /app/storage \
    && chmod -R 775 /app/bootstrap/cache \
    && chmod -R 775 /app/public

# Create storage link
RUN ln -sf /app/storage/app/public /app/public/storage

# Copy and prepare environment file
COPY .env.example /app/.env
RUN php artisan key:generate --force

# Copy Apache configuration
COPY apache.conf /etc/apache2/sites-available/000-default.conf
RUN a2enmod rewrite


# Set permissions for Laravel directories
RUN chown -R www-data:www-data /app \
    && chmod -R 755 /app/public \
    && chmod -R 777 /app/storage \
    && chmod -R 777 /app/bootstrap/cache


# Expose port
EXPOSE $PORT


# Configure Apache
ENV APACHE_DOCUMENT_ROOT /app/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# Enable Apache modules
RUN a2enmod rewrite headers

# Create script to update apache port
RUN echo '#!/bin/bash\n\
sed -i "s/Listen 80/Listen ${PORT:-80}/g" /etc/apache2/ports.conf\n\
sed -i "s/*:80/*:${PORT:-80}/g" /etc/apache2/sites-available/000-default.conf\n\
apache2-foreground' > /usr/local/bin/start-apache
RUN chmod +x /usr/local/bin/start-apache

# Set environment variables
ENV PORT=80

# Create startup script
RUN echo '#!/bin/bash\n\
# Clear all caches first\n\
php artisan config:clear\n\
php artisan cache:clear\n\
php artisan view:clear\n\
\n\
# Generate caches for production\n\
php artisan config:cache\n\
php artisan route:cache\n\
php artisan view:cache\n\
\n\
# Run migrations\n\
php artisan migrate --force\n\
\n\
# Configure Apache port\n\
sed -i "s/Listen 80/Listen ${PORT:-80}/g" /etc/apache2/ports.conf\n\
sed -i "s/*:80/*:${PORT:-80}/g" /etc/apache2/sites-available/000-default.conf\n\
\n\
# Start Apache\n\
apache2-foreground' > /usr/local/bin/startup.sh \
    && chmod +x /usr/local/bin/startup.sh

# Start Apache with dynamic port
CMD ["/usr/local/bin/startup.sh"]
