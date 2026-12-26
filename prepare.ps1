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
node ../Kuechenkrach.cjs menu
node ../Kuechenkrach.cjs arena
ffmpeg -v error -y -i Auswahl.wav -af volume=-1dB -b:a 160k Auswahl.mp3
ffmpeg -v error -y -i Arena.wav -af volume=-2dB -b:a 160k Arena.mp3
ffmpeg -v error -y -i oma.wav -af "highpass=f=140,atempo=1.15,aecho=0.8:0.6:80:0.3" shout.mp3
Pop-Location

