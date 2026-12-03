@echo off
rem Move into the folder of this script, so cl can find main.c.
cd /d "%~dp0"
rem Build with the Microsoft C compiler (cl.exe).
rem
rem vcvars64.bat sets up the paths so "cl" can be found.
rem It calls vswhere.exe, so we add vswhere's folder to PATH first.
set "PATH=%PATH%;C:\Program Files (x86)\Microsoft Visual Studio\Installer"
call "C:\Program Files\Microsoft Visual Studio\18\Community\VC\Auxiliary\Build\vcvars64.bat" >nul

rem cl          = the C compiler
rem /nologo     = don't print the compiler banner
rem /W4         = show many warnings (good for learning)
rem /std:c11    = use the C11 standard
rem main.c      = our source file
rem /Fe:        = name of the output program
cl /nologo /W4 /std:c11 main.c /Fe:contains-duplicate-hash-set.exe
