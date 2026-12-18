<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_contents', function (Blueprint $table) {
            $table->id();
            $table->enum('page', [
                'header',
                'home',
                'events',
                'event_detail',
                'contact',
                'footer',
            ]);
            $table->string('key');
            $table->enum('type', ['text', 'textarea', 'image', 'url']);
            $table->string('label');
            $table->text('value_th');
            $table->text('value_en')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['page', 'key']);
            $table->index(['page', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_contents');
    }
};
