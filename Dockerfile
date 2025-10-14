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
    python3 \
    python3-pip

# Clear cache
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Install PHP extensions
RUN docker-php-ext-install pdo_pgsql mbstring exif pcntl bcmath gd

# Get latest Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /app

# Copy existing application directory
COPY . .

# Install Python dependencies
COPY ml_service/requirements.txt ./ml_service/
RUN pip3 install -r ml_service/requirements.txt

# Install PHP dependencies
RUN composer install --no-interaction --no-dev --prefer-dist

# Copy Apache configuration
COPY apache.conf /etc/apache2/sites-available/000-default.conf
RUN a2enmod rewrite

# Set permissions
RUN chown -R www-data:www-data /app \
    && chmod -R 755 /app/storage

# Generate application key
RUN php artisan key:generate

# Expose port
EXPOSE $PORT

# Start Apache
CMD ["apache2-foreground"]
