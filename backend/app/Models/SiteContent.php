<?php

namespace App\Models;

use App\Enums\ContentPage;
use App\Enums\ContentType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['page', 'key', 'type', 'label', 'value_th', 'value_en', 'sort_order'])]
class SiteContent extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'page' => ContentPage::class,
            'type' => ContentType::class,
            'sort_order' => 'integer',
        ];
    }

    public function localized(string $locale): string
    {
        if ($locale === 'en' && filled($this->value_en)) {
            return $this->value_en;
        }

        return $this->value_th;
    }
}
