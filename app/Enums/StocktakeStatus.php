<?php

namespace App\Enums;

enum StocktakeStatus: string
{
    case Open = 'open';
    case Closed = 'closed';
}
