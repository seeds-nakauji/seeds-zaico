<?php

namespace App\Enums;

enum ItemStatus: string
{
    case InStock = 'in_stock';
    case Loaned = 'loaned';
    case Maintenance = 'maintenance';
    case Retired = 'retired';
    case Disposed = 'disposed';
}
