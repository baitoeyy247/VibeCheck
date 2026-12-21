<!DOCTYPE html>
<html lang="{{ $locale }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $copy['heading'] }}</title>
</head>
<body style="margin:0;padding:0;background:#F7F1F3;color:#1E1B24;font-family:'Noto Sans Thai',Tahoma,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{{ $copy['preheader'] }}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F1F3;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E8C8CC;">
                    <tr>
                        <td style="background:#5B1D48;padding:28px 32px;">
                            <p style="margin:0;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#F6C89F;">VibeCheck</p>
                            <h1 style="margin:8px 0 0;font-size:26px;line-height:1.4;color:#FFFFFF;font-weight:700;">{{ $copy['heading'] }}</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 32px 8px;">
                            <p style="margin:0 0 20px;font-size:16px;line-height:1.7;color:#1E1B24;">{{ $copy['intro'] }}</p>

                            @if ($duplicateEmail)
                                <p style="margin:0 0 20px;padding:12px 14px;background:#F6C89F;color:#3B102E;border-radius:10px;font-size:14px;line-height:1.6;">{{ $copy['duplicate'] }}</p>
                            @endif

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
                                <tr>
                                    <td style="padding:0 0 14px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['name'] }}</p>
                                        <p style="margin:4px 0 0;font-size:16px;font-weight:600;color:#1E1B24;">{{ $registrantName }}</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 14px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['event'] }}</p>
                                        <p style="margin:4px 0 0;font-size:16px;font-weight:600;color:#1E1B24;">{{ $eventTitle }}</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 14px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['when'] }}</p>
                                        <p style="margin:4px 0 0;font-size:16px;font-weight:600;color:#1E1B24;">{{ $eventWhen }}</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 14px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['location'] }}</p>
                                        <p style="margin:4px 0 0;font-size:16px;font-weight:600;color:#1E1B24;">{{ $eventLocation }}</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 8px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['seats'] }}</p>
                                        <p style="margin:4px 0 0;font-size:16px;font-weight:600;color:#1E1B24;">{{ $seats }}</p>
                                    </td>
                                </tr>
                            </table>

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;background:#FDECEB;border-radius:12px;">
                                <tr>
                                    <td align="center" style="padding:20px 16px;">
                                        <p style="margin:0;font-size:13px;color:#4B4652;">{{ $copy['code'] }}</p>
                                        <p style="margin:8px 0 0;font-size:32px;letter-spacing:0.08em;font-weight:800;color:#9D3F5B;">{{ $entryCode }}</p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 8px;font-size:15px;line-height:1.7;color:#1E1B24;">{{ $copy['hint'] }}</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:8px 32px 28px;">
                            <p style="margin:0;font-size:12px;line-height:1.6;color:#4B4652;">{{ $copy['footer'] }}</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
