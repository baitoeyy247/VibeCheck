{{ $copy['heading'] }}

{{ $copy['intro'] }}
@if ($duplicateEmail)

{{ $copy['duplicate'] }}
@endif

{{ $copy['name'] }}: {{ $registrantName }}
{{ $copy['event'] }}: {{ $eventTitle }}
{{ $copy['when'] }}: {{ $eventWhen }}
{{ $copy['location'] }}: {{ $eventLocation }}
{{ $copy['seats'] }}: {{ $seats }}
{{ $copy['code'] }}: {{ $entryCode }}

{{ $copy['hint'] }}

{{ $copy['footer'] }}
