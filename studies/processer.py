import os
import re


def remove_multiple_regexes(file_path, patterns, delete_entire_line=False):

    combined_pattern_str = "|".join(
        f"(?:{p})" for p in patterns
    )

    # Case-insensitive matching for ALL patterns
    master_pattern = re.compile(combined_pattern_str, re.I)

    temp_path = file_path + ".tmp"

    with open(file_path, "r", encoding="utf-8") as infile, \
         open(temp_path, "w", encoding="utf-8") as outfile:

        for line in infile:

            if delete_entire_line:
                if not master_pattern.search(line):
                    outfile.write(line)

            else:
                cleaned_line = master_pattern.sub("", line)
                outfile.write(cleaned_line)

    os.replace(temp_path, file_path)


patterns_to_remove = [
    r"\band\b", r"\bor\b",  r"\bbut\b", r"\bso\b", r"\bthe\b", r"\bto\b", r"\bis\b", r"though$", r"\bonly\b", r"all$", r"\bwas\b", r"\bwere\b", r"\bwhen\b", r"\bthis\b", r"\bthat\b", r"\bcan\b", r"\bbe\b", r"\bwith\b", r"\bof\b", r"\bindividual\b", r"\bindividual\b", r"\bboth\b", r"\bour\b",   r"\bnot\b",   r"\ball\b",     r"\blike\b",   
    r"\d+",   r"\bmeta\b$", r"\banalysis\b", r"\bsummary\b",  r"^result", r"\banother\b",   r"\bin\b", r"\balso\b", r"\bon\b", r"\bthese\b", r"\bshould\b", r"\bprofessional\b", r"\bprofessionals\b", r"\bcoordinator\b", r"\bassistant\b", r"\bmedical\b", r"\bcould\b", r"\bthem\b",r"\bs\b", r"\bafter\b",r"\bother\b", r"\bhow\b",
 r"\bpwd\b",  r"\bstudy\b",  r"\bstudies\b", r"\bto\b", r"\bthan\b", r"\bwho\b", r"\bdoes\b", r"\bwhich\b",  r"\bhave\b", r"\btwo\b", r"\bby\b",  r"\bno\b", r"\bfor\b", r"\doctor\b", r"\bmanager\b", r"\bnurse\b", r"\btherapist\b", r"\bdirector\b", r"\btable\b", r"\bmore\b", r"\bthose\b",r"\bout\b", r"\babout\b", r"\bF\b",
 r"\bparo\b",  r"\bwe\b",  r"\bhowever\b", r"[^a-zA-Z0-9\s]", r"\ban\b", r"\bare\b", r"\ba\b", r"\bthere\b", r"\bit\b", r"\bits\b", r"\bas\b", r"\btheir\b", r"\bfrom\b", r"\bsuch\b", r"\bone\b",r"\bthree\b", r"\bthey\b", r"\bdid\b", r"\bhad\b", r"\bbeen\b", r"\bsome\b", r"\bup\b", r"\bat\b", r"\bmay\b", r"\bwhat\b",
    r"\[\d+\]",  
]

remove_multiple_regexes("study2021.txt", patterns_to_remove)
remove_multiple_regexes("study2022.txt", patterns_to_remove)
remove_multiple_regexes("study2024.txt", patterns_to_remove)
remove_multiple_regexes("study2018.txt", patterns_to_remove)
remove_multiple_regexes("study2015.txt", patterns_to_remove)
