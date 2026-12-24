# Собирает страницы для Google Apps Script: стили, скрипты и картинки внутри одного файла.
use strict; use warnings; use utf8; use MIME::Base64;
binmode STDOUT, ':utf8';
sub text { open my $f, '<:utf8', $_[0] or die "$_[0]: $!"; local $/; return scalar <$f> }
sub image { open my $f, '<:raw', $_[0] or die "$_[0]: $!"; local $/; return 'data:image/' . ($_[0] =~ /webp$/ ? 'webp' : 'jpeg') . ';base64,' . encode_base64(scalar <$f>, '') }
my %pages = ('index.html' => 'Site.html', 'admin.html' => 'Admin.html', 'privacy.html' => 'Privacy.html');
for my $page (sort keys %pages) {
  my $html = text($page);
  $html =~ s{<link rel="icon"[^>]*>}{};
  $html =~ s{<link rel="stylesheet" href="(css/[^"?]+)[^"]*">}{'<style>' . text($1) . '</style>'}ge;
  $html =~ s{<script src="(js/[^"?]+)[^"]*"></script>}{'<script>' . text($1) . '</script>'}ge;
  $html =~ s{src="(img/[^"]+\.(?:jpg|webp))"}{'src="' . image($1) . '"'}ge;
  $html =~ s{apiUrl: "[^"]*"}{apiUrl: "__API_URL__", hosted: true};
  open my $out, '>:utf8', "google-script/$pages{$page}" or die $!;
  print $out $html;
  close $out;
  print "google-script/$pages{$page}\n";
}
# Кадры вращения для Google Диска одним файлом
my @f = sort glob 'img/spin/raven/*.webp';
if (@f == 60) {
  mkdir 'google-script/disk'; open my $out, '>:raw', 'google-script/disk/spin-raven.json' or die $!;
  print $out '[', join(',', map { my $s = image($_); $s =~ s/.*,//; "\"$s\"" } @f), ']'; close $out; print "google-script/disk/spin-raven.json\n";
}
# Всё одним текстом для Код.gs: страницы внутри кода, картинки и кадры вращения берутся с GitHub Pages
my $web = 'https://tarabrinsemen5-hub.github.io/felix-plants/';
open my $one, '>:utf8', 'google-script/Odnim-tekstom.gs' or die $!;
print $one text('google-script/Code.gs'), "\n// ===== Страницы сайта =====\nconst PAGES = {};\n";
for my $page (sort keys %pages) {
  my $html = text($page);
  $html =~ s{<link rel="icon"[^>]*>}{};
  $html =~ s{<link rel="stylesheet" href="(css/[^"?]+)[^"]*">}{'<style>' . text($1) . '</style>'}ge;
  $html =~ s{<script src="(js/[^"?]+)[^"]*"></script>}{'<script>' . text($1) . '</script>'}ge;
  $html =~ s{src="(img/[^"]+)"}{crossorigin="anonymous" src="$web$1"}g;
  $html =~ s{`img/spin/}{`${web}img/spin/}g;
  $html =~ s{if \(S\.hosted\) \{ const j}{if (false) \{ const j};
  $html =~ s{apiUrl: "[^"]*"}{apiUrl: "__API_URL__", hosted: true};
  $html =~ s/\r//g;
  (my $name = $pages{$page}) =~ s/\.html$//;
  print $one "PAGES.$name = [\n", join(",\n", map { my $l = $_; $l =~ s/([\\'])/\\$1/g; "'$l'" } split /\n/, $html, -1), "\n].join('\\n');\n";
}
close $one; print "google-script/Odnim-tekstom.gs\n";
