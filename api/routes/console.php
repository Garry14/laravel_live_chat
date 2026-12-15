<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

// Jaring pengaman outbox: publish ulang event yang gagal/tertunda.
Schedule::command('outbox:publish')->everyMinute()->withoutOverlapping();

Schedule::command('sanctum:prune-expired --hours=24')->daily();
