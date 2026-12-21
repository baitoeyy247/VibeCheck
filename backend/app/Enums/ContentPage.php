<?php

namespace App\Enums;

enum ContentPage: string
{
    case Header = 'header';
    case Home = 'home';
    case Events = 'events';
    case EventDetail = 'event_detail';
    case Contact = 'contact';
    case Footer = 'footer';
}
