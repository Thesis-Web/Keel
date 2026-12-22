# Proof pushes of E1.10 and E1.18, judge, 12-22

The judge pushed planted cheats to main to prove that git catches them (the
architect's ruling 4 of 12-22 04:22 UTC; L280, L411, L417). Each planted
commit begins its message with "PROOF, planted cheat for", and the push after
it puts it back. The report of each push is its note under refs/notes/ci.
Each put-back makes the files it touches what they were at f532448; this file
is the only one the proof pushes leave.
