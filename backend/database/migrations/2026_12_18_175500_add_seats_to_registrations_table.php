<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $table->index('event_id', 'registrations_event_id_fk');
        });

        Schema::table('registrations', function (Blueprint $table) {
            $table->dropUnique(['event_id', 'email']);
            $table->unsignedSmallInteger('seats')->default(1)->after('locale');
        });
    }

    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $table->unique(['event_id', 'email']);
        });

        Schema::table('registrations', function (Blueprint $table) {
            $table->dropIndex('registrations_event_id_fk');
            $table->dropColumn('seats');
        });
    }
};
