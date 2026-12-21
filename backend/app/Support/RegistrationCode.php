<?php

namespace App\Support;

class RegistrationCode
{
    public static function make(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $length = strlen($alphabet);
        $code = 'VC-';

        for ($i = 0; $i < 6; $i++) {
            $code .= $alphabet[random_int(0, $length - 1)];
        }

        return $code;
    }
}
