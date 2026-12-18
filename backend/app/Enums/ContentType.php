<?php

namespace App\Enums;

enum ContentType: string
{
    case Text = 'text';
    case Textarea = 'textarea';
    case Image = 'image';
    case Url = 'url';
}
