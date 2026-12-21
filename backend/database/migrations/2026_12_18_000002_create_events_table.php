<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title_th');
            $table->string('title_en')->nullable();
            $table->text('excerpt_th');
            $table->text('excerpt_en')->nullable();
            $table->longText('description_th');
            $table->longText('description_en')->nullable();
            $table->string('cover_image', 2048)->nullable();
            $table->dateTime('start_at');
            $table->dateTime('end_at');
            $table->string('location_th');
            $table->string('location_en')->nullable();
            $table->string('map_url', 2048)->nullable();
            $table->unsignedInteger('capacity');
            $table->dateTime('registration_close_at');
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->boolean('is_featured')->default(false);
            $table->timestamps();

            $table->index(['status', 'start_at']);
            $table->index('is_featured');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
