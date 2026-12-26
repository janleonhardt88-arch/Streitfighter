$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force assets,qa | Out-Null
Add-Type -AssemblyName System.Speech
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$v.SelectVoice('Microsoft Hedda Desktop')
$v.Rate=1
$v.SetOutputToWaveFile((Join-Path $PWD 'assets/oma.wav'))
$v.Speak('Mein Rüüücken!')
$v.Dispose()
Push-Location assets
node ../Kuechenkrach.cjs
ffmpeg -v error -y -i Kuechenkrach.wav -b:a 160k music.mp3
ffmpeg -v error -y -i oma.wav -af "highpass=f=140,atempo=1.15,aecho=0.8:0.6:80:0.3" shout.mp3
Pop-Location
ffmpeg -v error -y -ss 0.3 -i ../../06_private/Streitfighter/Konzept/Flow.mp4 -t 3.65 -an -vf "scale=854:480" -c:v libx264 -pix_fmt yuv420p -crf 23 -movflags +faststart assets/intro.mp4
